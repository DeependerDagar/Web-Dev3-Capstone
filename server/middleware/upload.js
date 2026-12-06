import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import config from '../config/env.js';
import { AppError } from '../utils/appError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const RESUME_DIR = path.resolve(__dirname, '../uploads/resumes');
export const LOGO_DIR = path.resolve(__dirname, '../uploads/logos');

fs.mkdirSync(RESUME_DIR, { recursive: true });
fs.mkdirSync(LOGO_DIR, { recursive: true });

function safeFilename(prefix, ext) {
  const unique = crypto.randomBytes(12).toString('hex');
  return `${prefix}-${Date.now()}-${unique}${ext.toLowerCase()}`;
}

const resumeStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, RESUME_DIR),
  filename: (req, _file, cb) => {
    const userId = req.user?._id?.toString() || 'candidate';
    cb(null, safeFilename(`resume-${userId}`, '.pdf'));
  },
});

const logoStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, LOGO_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '.png').toLowerCase();
    const safeExt = ['.png', '.jpg', '.jpeg', '.webp'].includes(ext) ? ext : '.png';
    const userId = req.user?._id?.toString() || 'company';
    cb(null, safeFilename(`logo-${userId}`, safeExt));
  },
});

export const uploadResumeMulter = multer({
  storage: resumeStorage,
  limits: { fileSize: config.maxResumeSizeBytes },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (file.mimetype !== 'application/pdf' || ext !== '.pdf') {
      return cb(new AppError('Only valid PDF files (.pdf) are allowed for resumes.', 400));
    }
    return cb(null, true);
  },
});

export const uploadLogoMulter = multer({
  storage: logoStorage,
  limits: { fileSize: config.maxLogoSizeBytes },
  fileFilter: (_req, file, cb) => {
    const allowedMime = ['image/png', 'image/jpeg', 'image/webp'];
    const ext = path.extname(file.originalname || '').toLowerCase();
    const allowedExt = ['.png', '.jpg', '.jpeg', '.webp'];
    if (!allowedMime.includes(file.mimetype) || !allowedExt.includes(ext)) {
      return cb(new AppError('Company logo must be a PNG, JPG, or WEBP image.', 400));
    }
    return cb(null, true);
  },
});

/**
 * Verifies the uploaded file begins with the PDF %PDF- header bytes.
 */
export function verifyPdfMagicBytes(filePath) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buffer = Buffer.alloc(5);
    const bytesRead = fs.readSync(fd, buffer, 0, 5, 0);
    if (bytesRead < 5) return false;
    return buffer.toString('utf8') === '%PDF-';
  } finally {
    fs.closeSync(fd);
  }
}

export function removeFileSafely(filePath) {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // Ignore cleanup errors
  }
}
