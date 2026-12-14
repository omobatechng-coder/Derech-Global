import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { prisma } from './prisma';

const STORAGE_DIR = path.resolve(process.cwd(), process.env.FILE_STORAGE_DIR || './storage/private');

const ALLOWED_MIME_TYPES: Record<string, { ext: string; magic?: number[][] }> = {
  'application/pdf': { ext: '.pdf', magic: [[0x25, 0x50, 0x44, 0x46]] },
  'application/msword': { ext: '.doc', magic: [[0xd0, 0xcf, 0x11, 0xe0]] },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': {
    ext: '.docx',
    magic: [[0x50, 0x4b, 0x03, 0x04]],
  },
  'image/png': { ext: '.png', magic: [[0x89, 0x50, 0x4e, 0x47]] },
  'image/jpeg': { ext: '.jpg', magic: [[0xff, 0xd8, 0xff]] },
  'image/webp': { ext: '.webp', magic: [[0x52, 0x49, 0x46, 0x46]] },
};

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB

export function validateFileMagic(buffer: Buffer, mimeType: string): boolean {
  const spec = ALLOWED_MIME_TYPES[mimeType];
  if (!spec) return false;
  if (!spec.magic) return true;
  return spec.magic.some((sig) => sig.every((byte, idx) => buffer[idx] === byte));
}

export async function savePrivateFile(params: {
  file: File;
  ownerUserId?: string | null;
  entityType: string;
  entityId?: string | null;
  allowImagesOnly?: boolean;
}) {
  const { file, ownerUserId, entityType, entityId, allowImagesOnly } = params;
  if (file.size === 0 || file.size > MAX_FILE_BYTES) {
    throw new Error('File must be between 1 byte and 5MB.');
  }

  const mime = file.type;
  if (!ALLOWED_MIME_TYPES[mime]) {
    throw new Error('Unsupported file format. Allowed: PDF, DOC, DOCX, PNG, JPG, WEBP.');
  }
  if (allowImagesOnly && !mime.startsWith('image/')) {
    throw new Error('Only image files (PNG, JPG, WEBP) are allowed.');
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!validateFileMagic(buffer, mime)) {
    throw new Error('File signature does not match declared file type.');
  }

  const storedKey = `${Date.now()}-${crypto.randomUUID()}${ALLOWED_MIME_TYPES[mime].ext}`;
  try {
    await fs.mkdir(STORAGE_DIR, { recursive: true });
    await fs.writeFile(path.join(STORAGE_DIR, storedKey), buffer);
  } catch {
    // Cloud ephemeral filesystem optional; binary persisted safely in PostgreSQL below
  }

  const safeOriginal = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);

  return prisma.storedFile.create({
    data: {
      originalName: safeOriginal,
      storedKey,
      mimeType: mime,
      sizeBytes: buffer.length,
      ownerUserId: ownerUserId ?? null,
      entityType,
      entityId: entityId ?? null,
      isPrivate: true,
      data: new Uint8Array(buffer),
    },
  });
}

export async function readPrivateFile(storedKey: string, dbBytes?: Uint8Array | Buffer | null): Promise<Buffer> {
  if (dbBytes && dbBytes.length > 0) {
    return Buffer.from(dbBytes);
  }
  const safeKey = path.basename(storedKey);
  const fullPath = path.join(STORAGE_DIR, safeKey);
  return fs.readFile(fullPath);
}
