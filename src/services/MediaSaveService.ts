import { collectionManager, fileManager } from "../lib";

class MediaSaveService {
    async saveFromUrl(mediaUrl: string, fileName?: string, metadata?: any) {
        const result = await fileManager.downloadMediaToGallery(mediaUrl, fileName);

        if (!result) throw new Error("File save failed");

        await collectionManager.addMediaToDatabase({
            filePath: result.savedUri,
            fileSize: result.fileSize,
            type: result.detectedType,
            createdAt: Date.now(),
            sourceUrl: result.sourceUrl,
            ...metadata,
        });

        return true;
    }
}

export default new MediaSaveService();
