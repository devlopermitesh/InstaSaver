import { Platform, Alert } from 'react-native';
import Share, { ShareOptions, Social } from 'react-native-share';
import RNFS from 'react-native-fs';

class ShareManager {
    /**
     * Share a link or text content
     * @param title - Title for the share dialog
     * @param message - Message/description to share
     * @param url - URL to share (optional)
     */
    async shareLink(
        title: string,
        message: string,
        url?: string
    ): Promise<boolean> {
        try {
            const options: ShareOptions = {
                title: title,
                message: url ? `${message}\n\n${url}` : message,
                url: url,
            };

            const result = await Share.open(options);

            if (result.success) {
                console.log('Link shared successfully');
                return true;
            }

            return false;
        } catch (error: any) {
            // User cancelled
            if (error.message === 'User did not share') {
                console.log('Share cancelled by user');
                return false;
            }

            console.error('Share link error:', error);
            Alert.alert('Share Failed', 'Unable to share link. Please try again.');
            return false;
        }
    }

    /**
     * Share media file (image or video)
     * @param title - Title for the share dialog
     * @param fileUrl - Local file path or remote URL
     * @param type - MIME type (e.g., 'image/jpeg', 'video/mp4')
     * @param message - Optional message to include with media
     */
    async shareMedia(
        title: string,
        fileUrl: string,
        type: string,
        message?: string
    ): Promise<boolean> {
        try {
            let shareUrl = fileUrl;
            let isTemporary = false;

            // If remote URL, download to temp first
            if (fileUrl.startsWith('http://') || fileUrl.startsWith('https://')) {
                const extension = this.getExtensionFromMimeType(type);
                const tempPath = `${RNFS.CachesDirectoryPath}/share_${Date.now()}${extension}`;

                console.log('Downloading media for sharing...');

                const download = await RNFS.downloadFile({
                    fromUrl: fileUrl,
                    toFile: tempPath,
                });

                const result = await download.promise;

                if (result.statusCode !== 200) {
                    throw new Error('Failed to download media');
                }

                shareUrl = `file://${tempPath}`;
                isTemporary = true;
            } else if (!fileUrl.startsWith('file://')) {
                // Ensure file:// prefix for local files
                shareUrl = `file://${fileUrl}`;
            }

            const options: ShareOptions = {
                title: title,
                message: message,
                url: shareUrl,
                type: type,
                failOnCancel: false,
            };

            const shareResult = await Share.open(options);

            // Clean up temp file if it was downloaded
            if (isTemporary) {
                try {
                    await RNFS.unlink(shareUrl.replace('file://', ''));
                } catch (unlinkError) {
                    console.log('Failed to delete temp file:', unlinkError);
                }
            }

            if (shareResult.success) {
                console.log('Media shared successfully');
                return true;
            }

            return false;
        } catch (error: any) {
            if (error.message === 'User did not share') {
                console.log('Share cancelled by user');
                return false;
            }

            console.error('Share media error:', error);
            Alert.alert('Share Failed', 'Unable to share media. Please try again.');
            return false;
        }
    }

    /**
     * Share image specifically
     * @param imageUrl - Local path or remote URL of image
     * @param title - Title for share dialog
     * @param message - Optional message
     */
    async shareImage(
        imageUrl: string,
        title: string = 'Share Image',
        message?: string
    ): Promise<boolean> {
        const mimeType = this.getMimeTypeFromUrl(imageUrl, 'image/jpeg');
        return this.shareMedia(title, imageUrl, mimeType, message);
    }

    /**
     * Share video specifically
     * @param videoUrl - Local path or remote URL of video
     * @param title - Title for share dialog
     * @param message - Optional message
     */
    async shareVideo(
        videoUrl: string,
        title: string = 'Share Video',
        message?: string
    ): Promise<boolean> {
        const mimeType = this.getMimeTypeFromUrl(videoUrl, 'video/mp4');
        return this.shareMedia(title, videoUrl, mimeType, message);
    }

    /**
     * Share Instagram Reel/Post
     * Optimized for Instagram sharing with proper formatting
     */
    async shareInstagramContent(
        mediaUrl: string,
        caption?: string,
        isVideo: boolean = false
    ): Promise<boolean> {
        const title = isVideo ? 'Share Reel' : 'Share Post';
        const type = isVideo ? 'video/mp4' : 'image/jpeg';

        return this.shareMedia(title, mediaUrl, type, caption);
    }

    /**
     * Share to specific social platform
     * @param platform - Social platform identifier
     * @param mediaUrl - Media file URL
     * @param message - Message to share
     */
    async shareToSocial(
        platform: 'instagram' | 'whatsapp' | 'facebook' | 'twitter',
        mediaUrl?: string,
        message?: string
    ): Promise<boolean> {
        try {
            const socialMapping: Record<string, Social> = {
                instagram: Social.Instagram,
                whatsapp: Social.Whatsapp,
                facebook: Social.Facebook,
                twitter: Social.Twitter,
            };

            const options: ShareOptions = {
                message: message,
                url: mediaUrl,
            };

            const shareOptions: any = {
                ...options,
                social: socialMapping[platform],
            };

            // Add appId for Facebook sharing
            if (platform === 'facebook') {
                shareOptions.appId = 'YOUR_FACEBOOK_APP_ID';
            }

            await Share.shareSingle(shareOptions);
            return true;
        } catch (error: any) {
            if (error.message === 'User did not share') {
                return false;
            }

            console.error(`Share to ${platform} error:`, error);
            Alert.alert(
                'Not Available',
                `${platform.charAt(0).toUpperCase() + platform.slice(1)} app not installed or sharing failed.`
            );
            return false;
        }
    }

    /**
     * Share multiple items at once
     * @param items - Array of files to share
     * @param title - Title for share dialog
     * @param message - Optional message
     */
    async shareMultiple(
        items: Array<{ url: string; type: string }>,
        title: string = 'Share',
        message?: string
    ): Promise<boolean> {
        try {
            const urls: string[] = [];
            const tempFiles: string[] = [];

            // Process all items
            for (const item of items) {
                let url = item.url;

                // Download remote files to temp
                if (url.startsWith('http://') || url.startsWith('https://')) {
                    const extension = this.getExtensionFromMimeType(item.type);
                    const tempPath = `${RNFS.CachesDirectoryPath}/share_${Date.now()}_${urls.length}${extension}`;

                    const download = await RNFS.downloadFile({
                        fromUrl: url,
                        toFile: tempPath,
                    });

                    const result = await download.promise;
                    if (result.statusCode === 200) {
                        url = `file://${tempPath}`;
                        tempFiles.push(tempPath);
                    }
                } else if (!url.startsWith('file://')) {
                    url = `file://${url}`;
                }

                urls.push(url);
            }

            const options: ShareOptions = {
                title: title,
                message: message,
                urls: urls,
                failOnCancel: false,
            };

            const result = await Share.open(options);

            // Clean up temp files
            for (const tempFile of tempFiles) {
                try {
                    await RNFS.unlink(tempFile);
                } catch (err) {
                    console.log('Failed to delete temp file:', err);
                }
            }

            return result.success || false;
        } catch (error: any) {
            if (error.message === 'User did not share') {
                return false;
            }

            console.error('Share multiple error:', error);
            Alert.alert('Share Failed', 'Unable to share items. Please try again.');
            return false;
        }
    }

    /**
     * Helper: Get MIME type from file URL
     */
    private getMimeTypeFromUrl(url: string, defaultType: string): string {
        const extension = url.toLowerCase().split('.').pop();

        const mimeTypes: Record<string, string> = {
            jpg: 'image/jpeg',
            jpeg: 'image/jpeg',
            png: 'image/png',
            gif: 'image/gif',
            webp: 'image/webp',
            mp4: 'video/mp4',
            mov: 'video/quicktime',
            avi: 'video/x-msvideo',
            mkv: 'video/x-matroska',
            webm: 'video/webm',
        };

        return mimeTypes[extension || ''] || defaultType;
    }

    /**
     * Helper: Get file extension from MIME type
     */
    private getExtensionFromMimeType(mimeType: string): string {
        const extensions: Record<string, string> = {
            'image/jpeg': '.jpg',
            'image/png': '.png',
            'image/gif': '.gif',
            'image/webp': '.webp',
            'video/mp4': '.mp4',
            'video/quicktime': '.mov',
            'video/x-msvideo': '.avi',
            'video/x-matroska': '.mkv',
            'video/webm': '.webm',
        };

        return extensions[mimeType] || '.bin';
    }
}

export default ShareManager;