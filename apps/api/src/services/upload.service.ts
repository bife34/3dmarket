export class UploadService {
  async getSignedUrl(filename: string, contentType: string) {
    // TODO: Generate S3/CDN signed URL
    // TODO: Validate content type
    return { url: 'https://cdn.adify.pt/upload', key: 'uploads/file-key' };
  }

  async completeUpload(key: string, tileId: string) {
    // TODO: Trigger image processing job
    // TODO: Generate LODs (128, 256, 512, 1024)
    // TODO: Transcode to AVIF/WebP
    // TODO: Update tile revision with image keys
    return { success: true };
  }
}
