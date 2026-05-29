import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class S3Service implements OnModuleInit {
  private readonly logger = new Logger('S3StorageConnection');
  private s3Client: any = null;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    const accessKeyId = this.configService.get<string>('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>('AWS_SECRET_ACCESS_KEY');
    const region = this.configService.get<string>('AWS_REGION');
    const bucketName = this.configService.get<string>('AWS_S3_BUCKET');

    if (!accessKeyId || !secretAccessKey || !region || !bucketName) {
      this.logger.warn('AWS S3 configuration missing in env. Using Mock S3 File Storage Fallback.');
      return;
    }

    try {
      this.logger.log('Attempting to connect to AWS S3...');
      const { S3Client } = require('@aws-sdk/client-s3');
      
      this.s3Client = new S3Client({
        region,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
      this.logger.log(`Successfully connected to AWS S3 (Bucket: "${bucketName}", Region: "${region}").`);
    } catch (err: any) {
      this.logger.error(
        'Failed to connect to AWS S3 (@aws-sdk/client-s3 package is missing or misconfigured). Using Mock S3 Fallback.',
        err.message || err,
      );
    }
  }

  async generatePresignedUrl(key: string): Promise<string> {
    // If it's a mock URL or full URL not in S3, return it as is
    if (!key || key.startsWith('http') && !key.includes('.amazonaws.com')) {
      return key;
    }

    const bucketName = this.configService.get<string>('AWS_S3_BUCKET');
    const region = this.configService.get<string>('AWS_REGION');

    if (!this.s3Client || !bucketName || !region) {
      return key;
    }

    try {
      const { GetObjectCommand } = require('@aws-sdk/client-s3');
      const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

      // Clean the key from full URL if passed by accident
      const cleanKey = this.extractS3Key(key);
      const originalFileName = this.extractOriginalFileName(cleanKey);

      const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: cleanKey,
        ResponseContentDisposition: `attachment; filename="${encodeURIComponent(originalFileName)}"`,
      });

      const signedUrl = await getSignedUrl(this.s3Client, command, {
        expiresIn: 3600, // 1 hour expiration
      });

      return signedUrl;
    } catch (error: any) {
      this.logger.error(`Failed to generate presigned URL for key "${key}":`, error.message || error);
      return key;
    }
  }

  extractOriginalFileName(key: string): string {
    if (!key) return 'file';
    const parts = key.split('/');
    const fileNameWithId = parts[parts.length - 1];
    const dashIndex = fileNameWithId.indexOf('-');
    if (dashIndex !== -1) {
      return fileNameWithId.substring(dashIndex + 1);
    }
    return fileNameWithId;
  }

  extractS3Key(urlOrKey: string): string {
    if (!urlOrKey) return '';
    if (!urlOrKey.startsWith('http')) return urlOrKey; // Already a raw key

    try {
      const url = new URL(urlOrKey);
      // Pathname has format "/activities/xxx-filename.ext", substring(1) trims the leading slash
      return decodeURIComponent(url.pathname.substring(1));
    } catch (e) {
      return urlOrKey;
    }
  }

  async uploadFile(file: Express.Multer.File): Promise<{ url: string; fileName: string; mimeType: string; size: number }> {
    const bucketName = this.configService.get<string>('AWS_S3_BUCKET');
    const region = this.configService.get<string>('AWS_REGION');

    if (!this.s3Client || !bucketName || !region) {
      this.logger.log(`[Mock S3 Upload] Storing file "${file.originalname}" (${(file.size / 1024).toFixed(1)} KB) using mock fallback.`);
      const isImg = file.mimetype.startsWith('image/');
      const mockUrl = isImg 
        ? `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=600&auto=format&fit=crop`
        : `https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf`;

      return {
        url: mockUrl,
        fileName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
      };
    }

    this.logger.log(`Attempting to upload file "${file.originalname}" (${(file.size / 1024).toFixed(1)} KB) to AWS S3...`);
    const uniqueId = Math.random().toString(36).substring(2, 15);
    const fileName = `${uniqueId}-${file.originalname}`;
    const key = `activities/${fileName}`;

    try {
      const { PutObjectCommand } = require('@aws-sdk/client-s3');
      
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: bucketName,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );

      // Generate a presigned URL immediately for the response/upload preview
      const presignedUrl = await this.generatePresignedUrl(key);
      this.logger.log(`Successfully uploaded file "${file.originalname}" to AWS S3. Key: ${key}`);
      
      return {
        url: presignedUrl,
        fileName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
      };
    } catch (error: any) {
      this.logger.error(`Failed to upload file "${file.originalname}" to AWS S3:`, error.message || error);
      throw error;
    }
  }
}
