import { Platform, Alert, PermissionsAndroid } from 'react-native';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import RNFS from 'react-native-fs';

type MediaType = 'image' | 'video';

class FileManager {
    /**
     * Request appropriate storage permissions based on Android version
     */
    async requestStoragePermission(): Promise<boolean> {
        if (Platform.OS !== 'android') return true;

        const apiLevel = Number(Platform.Version);

        try {
            // Android 13+ (API 33+) - Granular media permissions
            if (apiLevel >= 33) {
                const permissions = await PermissionsAndroid.requestMultiple([
                    PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
                    PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
                ]);
                return Object.values(permissions).every(
                    p => p === PermissionsAndroid.RESULTS.GRANTED
                );
            }

            // Android 10-12 (API 29-32) - Read external storage
            if (apiLevel >= 29) {
                const permission = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
                    {
                        title: 'Storage Permission',
                        message: 'App needs access to save media to your gallery',
                        buttonPositive: 'OK',
                    }
                );
                return permission === PermissionsAndroid.RESULTS.GRANTED;
            }

            // Android 9 and below - Write external storage
            const permission = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
                {
                    title: 'Storage Permission',
                    message: 'App needs access to save media to your gallery',
                    buttonPositive: 'OK',
                }
            );
            return permission === PermissionsAndroid.RESULTS.GRANTED;
        } catch (err) {
            console.error('Permission error:', err);
            return false;
        }
    }

    /**
     * Detect media type from URL or filename
     */
    private detectMediaType(url: string, fileName?: string): MediaType {
        const urlLower = url.toLowerCase();
        const fileNameLower = fileName?.toLowerCase() || '';

        const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.m4v'];
        const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'];

        // Check by extension
        const hasVideoExt = videoExtensions.some(ext =>
            urlLower.endsWith(ext) || fileNameLower.endsWith(ext)
        );
        const hasImageExt = imageExtensions.some(ext =>
            urlLower.endsWith(ext) || fileNameLower.endsWith(ext)
        );

        if (hasVideoExt) return 'video';
        if (hasImageExt) return 'image';

        // Fallback: check for common video/image indicators in URL
        if (urlLower.includes('video') || urlLower.includes('.mp4')) return 'video';
        if (urlLower.includes('image') || urlLower.includes('photo')) return 'image';

        // Default to image
        return 'image';
    }

    /**
     * Get appropriate file extension based on media type
     */
    private getExtension(mediaType: MediaType, originalFileName?: string): string {
        if (originalFileName) {
            const match = originalFileName.match(/\.(jpg|jpeg|png|gif|webp|mp4|mov|avi|mkv)$/i);
            if (match) return match[0];
        }
        return mediaType === 'video' ? '.mp4' : '.jpg';
    }

    /**
     * Download and save media (image or video) to gallery
     */
    async downloadMediaToGallery(
        mediaUrl: string,
        fileName?: string,
        mediaType?: MediaType,
    ): Promise<{ savedUri: string; fileSize: number; sourceUrl: string; detectedType: MediaType } | false> {
        try {
            // Request permission
            const hasPermission = await this.requestStoragePermission();
            if (!hasPermission) {
                Alert.alert(
                    'Permission Denied',
                    'Storage permission is required to save media to gallery'
                );
                return false;
            }

            // Auto-detect media type if not provided
            const detectedType = mediaType || this.detectMediaType(mediaUrl, fileName);

            // Generate filename
            const extension = this.getExtension(detectedType, fileName);
            const finalFileName = fileName
                ? `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.]/g, '_')}`
                : `instasave_${Date.now()}${extension}`;

            // Ensure proper extension
            const fileNameWithExt = finalFileName.includes('.')
                ? finalFileName
                : finalFileName + extension;

            // Download to temp location
            const tempPath = `${RNFS.CachesDirectoryPath}/${fileNameWithExt}`;

            console.log(`Downloading ${detectedType}:`, mediaUrl);

            const download = RNFS.downloadFile({
                fromUrl: mediaUrl,
                toFile: tempPath,
            });

            const result = await download.promise;

            if (result.statusCode !== 200) {
                throw new Error(`Download failed with status ${result.statusCode}`);
            }

            console.log('Download complete, saving to gallery...');

            // Save to gallery with correct type
            const savedUri = await CameraRoll.save(tempPath, {
                type: detectedType === 'video' ? 'video' : 'photo',
                album: 'Instasave' // Optional: create custom album
            });


            // //  Get file info
            const fileInfo = await RNFS.stat(tempPath);

            // Clean up temp file
            await RNFS.unlink(tempPath);

            const mediaTypeText = detectedType === 'video' ? 'Video' : 'Image';
            Alert.alert('Success!', `${mediaTypeText} saved to Gallery`);

            return {
                savedUri,
                fileSize: fileInfo.size,
                detectedType,
                sourceUrl: mediaUrl,
            };
        } catch (err: any) {
            console.error('Save error:', err);
            Alert.alert('Failed', err.message || 'Could not save media to gallery');
            return false;
        }
    }

    /**
     * Download video specifically (convenience method)
     */
    async downloadVideo(videoUrl: string, fileName?: string): Promise<{ savedUri: string; fileSize: number; detectedType: MediaType, sourceUrl: string } | false> {
        return this.downloadMediaToGallery(videoUrl, fileName, 'video');
    }

    /**
     * Download image specifically (convenience method)
     */
    async downloadImage(imageUrl: string, fileName?: string): Promise<{ savedUri: string; fileSize: number; detectedType: MediaType, sourceUrl: string } | false> {
        return this.downloadMediaToGallery(imageUrl, fileName, 'image');
    }

    /**
     * Download multiple media files
     */
    async downloadMultipleMedia(
        mediaItems: Array<{ url: string; fileName?: string; type?: MediaType }>
    ): Promise<{ success: number; failed: number }> {
        let success = 0;
        let failed = 0;

        for (const item of mediaItems) {
            const result = await this.downloadMediaToGallery(
                item.url,
                item.fileName,
                item.type
            );
            if (result) {
                success++;
            } else {
                failed++;
            }
        }

        Alert.alert(
            'Download Complete',
            `${success} saved, ${failed} failed`
        );

        return { success, failed };
    }
}

export default FileManager;