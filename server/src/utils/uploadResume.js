import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { Readable } from 'stream';
import cloudinary from '../config/cloudinary.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const uploadsRoot = process.env.VERCEL
  ? '/tmp/uploads'
  : path.join(__dirname, '../../uploads');

const isCloudinaryConfigured = () => {
  const name = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  return Boolean(
    name && key && secret &&
    name !== 'demo_cloud' &&
    key !== 'demo_key' &&
    secret !== 'demo_secret'
  );
};

/**
 * Upload a PDF buffer to Cloudinary when configured, or persist locally under /uploads.
 */
export const uploadResumeBuffer = async (file, folder = 'resumes') => {
  if (isCloudinaryConfigured()) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { resource_type: 'raw', folder },
        (error, result) => {
          if (error) reject(error);
          else resolve(result.secure_url);
        }
      );
      Readable.from(file.buffer).pipe(stream);
    });
  }

  const targetDir = path.join(uploadsRoot, folder);
  await fs.mkdir(targetDir, { recursive: true });
  const safeName = (file.originalname || 'resume.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
  const filename = `${Date.now()}_${safeName}`;
  await fs.writeFile(path.join(targetDir, filename), file.buffer);
  return `/uploads/${folder}/${filename}`;
};
