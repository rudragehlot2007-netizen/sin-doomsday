import crypto from 'node:crypto';
import path from 'node:path';
import { Types } from 'mongoose';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { MediaAsset, MediaCategory, IMediaAsset } from '../models/MediaAsset.js';

export const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export function validateUploadFile(file: {
  originalname: string;
  mimetype: string;
  size: number;
}): void {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error(`Unsupported file extension: ${ext}`);
  }
  if (!ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
    throw new Error(`Unsupported MIME type: ${file.mimetype}`);
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    throw new Error(`File exceeds maximum allowed size of ${MAX_UPLOAD_SIZE_BYTES / (1024 * 1024)}MB`);
  }
}

export async function uploadMediaAsset(params: {
  file: { buffer: Buffer; originalname: string; mimetype: string; size: number };
  category: MediaCategory;
  uploadedBy?: Types.ObjectId | string;
  isPublic?: boolean;
}): Promise<IMediaAsset> {
  validateUploadFile(params.file);

  const folder = `sinverse_doomsday/${params.category}`;
  let publicId = `${folder}/${crypto.randomUUID()}`;
  let url: string;
  let secureUrl: string;
  let format = path.extname(params.file.originalname).replace('.', '').toLowerCase() || 'png';
  let width: number | undefined;
  let height: number | undefined;

  if (isCloudinaryConfigured()) {
    const result = await new Promise<{
      public_id: string;
      url: string;
      secure_url: string;
      format: string;
      width: number;
      height: number;
    }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [
            { width: 1600, height: 1600, crop: 'limit' },
            { quality: 'auto:good', fetch_format: 'auto' },
          ],
        },
        (error, res) => {
          if (error || !res) {
            return reject(error || new Error('Cloudinary upload failed'));
          }
          resolve(res);
        }
      );
      stream.end(params.file.buffer);
    });

    publicId = result.public_id;
    url = result.url;
    secureUrl = result.secure_url;
    format = result.format;
    width = result.width;
    height = result.height;
  } else {
    // Safe local/test fallback when Cloudinary credentials are not yet configured
    secureUrl = `https://res.cloudinary.com/demo/image/upload/${publicId}.${format}`;
    url = secureUrl;
  }

  const asset = await MediaAsset.create({
    uploadedBy: params.uploadedBy ? new Types.ObjectId(params.uploadedBy) : undefined,
    category: params.category,
    publicId,
    url,
    secureUrl,
    format,
    bytes: params.file.size,
    width,
    height,
    mimeType: params.file.mimetype,
    isPublic: params.isPublic ?? true,
  });

  return asset;
}

export async function deleteMediaAsset(publicId: string, requesterId?: string, isAdmin = false): Promise<void> {
  const asset = await MediaAsset.findOne({ publicId });
  if (!asset) {
    throw new Error('Media asset not found');
  }

  if (!isAdmin && asset.uploadedBy && asset.uploadedBy.toString() !== requesterId) {
    throw new Error('Unauthorized to delete this media asset');
  }

  if (isCloudinaryConfigured()) {
    await cloudinary.uploader.destroy(publicId);
  }

  await asset.deleteOne();
}
