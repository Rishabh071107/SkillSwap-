import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';
import { env } from '../config/env.js';
import { Errors } from '../utils/errors.js';

const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PHOTO_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(Errors.badRequest('Only JPEG, PNG, and WebP images are allowed'));
    }
    return cb(null, true);
  },
});

function detectImageType(buffer) {
  if (!buffer || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: '.png', mime: 'image/png' };
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }

  return null;
}

export function handleProfilePhotoUpload(req, res, next) {
  upload.single('photo')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(Errors.badRequest('Profile photo must be 2MB or smaller'));
        }
        return next(Errors.badRequest(err.message));
      }
      return next(err);
    }
    return next();
  });
}

export async function persistValidatedPhoto(file) {
  if (!file) {
    throw Errors.badRequest('Photo file is required');
  }

  const detected = detectImageType(file.buffer);
  if (!detected || detected.mime !== file.mimetype) {
    throw Errors.badRequest('Invalid or mismatched image file content');
  }

  const uploadDir = path.resolve(process.cwd(), env.UPLOAD_DIR, 'profiles');
  await fs.mkdir(uploadDir, { recursive: true });

  const filename = `${crypto.randomUUID()}${detected.ext}`;
  const fullPath = path.join(uploadDir, filename);
  await fs.writeFile(fullPath, file.buffer);

  return `/uploads/profiles/${filename}`;
}
