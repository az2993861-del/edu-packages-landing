import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { logAdminActivity, requireAdmin } from '@/lib/auth';

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const MAX_BYTES = 2 * 1024 * 1024; // 2MB

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const formData = await req.formData().catch(() => null);
  const file = formData?.get('file');
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: 'FILE_REQUIRED' }, { status: 400 });
  }

  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return NextResponse.json({ error: 'INVALID_IMAGE_TYPE' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'FILE_TOO_LARGE' }, { status: 400 });
  }

  const uploadDir = path.resolve(process.cwd(), 'public', 'uploads');
  fs.mkdirSync(uploadDir, { recursive: true });

  const safeFilename = `${crypto.randomUUID()}${ext}`;
  const targetPath = path.resolve(uploadDir, safeFilename);
  if (!targetPath.startsWith(uploadDir + path.sep)) {
    return NextResponse.json({ error: 'INVALID_PATH' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(targetPath, buffer);

  const publicUrl = `/uploads/${safeFilename}`;
  logAdminActivity(auth.user.id, 'IMAGE_UPLOADED', 'upload', safeFilename, {
    size: file.size,
    type: file.type,
  });

  return NextResponse.json({ url: publicUrl }, { status: 201 });
}
