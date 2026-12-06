import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getAdminDb,
  isFirebaseAdminConfigured,
  verifyAdminRequest,
} from '@/lib/firebase-admin';
import { verifyFetchMetadata } from '@/lib/security';

export const runtime = 'nodejs';

const PatchAssignmentSchema = z.object({
  isActive: z.boolean().optional(),
  showSolutionsAfterSubmit: z.boolean().optional(),
  expiresAt: z.string().max(40).nullable().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const fmBlock = verifyFetchMetadata(req);
  if (fmBlock) return fmBlock;

  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Firebase Admin SDK chưa được cấu hình.' },
      { status: 503 }
    );
  }

  const { code } = await context.params;
  if (!code || !/^[A-Z0-9_-]{4,32}$/i.test(code)) {
    return NextResponse.json({ error: 'Mã link không hợp lệ.' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu không hợp lệ.' }, { status: 400 });
  }

  const parsed = PatchAssignmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Thông tin cập nhật không hợp lệ.' }, { status: 400 });
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ error: 'Firestore unavailable.' }, { status: 503 });
  }

  const docRef = db.collection('assignments').doc(code);
  const snap = await docRef.get();
  if (!snap.exists) {
    return NextResponse.json({ error: 'Không tìm thấy link giao bài.' }, { status: 404 });
  }

  const updates: Record<string, unknown> = {};
  if (typeof parsed.data.isActive === 'boolean') {
    updates.isActive = parsed.data.isActive;
  }
  if (typeof parsed.data.showSolutionsAfterSubmit === 'boolean') {
    updates.showSolutionsAfterSubmit = parsed.data.showSolutionsAfterSubmit;
  }
  if (parsed.data.expiresAt !== undefined) {
    if (parsed.data.expiresAt === null) {
      updates.expiresAt = null;
    } else {
      const ts = Date.parse(parsed.data.expiresAt);
      if (!Number.isFinite(ts)) {
        return NextResponse.json({ error: 'Hạn nộp không hợp lệ.' }, { status: 400 });
      }
      updates.expiresAt = new Date(ts).toISOString();
    }
  }

  if (Object.keys(updates).length > 0) {
    await docRef.update(updates);
  }

  return NextResponse.json({ updated: true, code, ...updates });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const fmBlock = verifyFetchMetadata(req);
  if (fmBlock) return fmBlock;

  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Firebase Admin SDK chưa được cấu hình.' },
      { status: 503 }
    );
  }

  const { code } = await context.params;
  if (!code || !/^[A-Z0-9_-]{4,32}$/i.test(code)) {
    return NextResponse.json({ error: 'Mã link không hợp lệ.' }, { status: 400 });
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ error: 'Firestore unavailable.' }, { status: 503 });
  }

  await db.collection('assignments').doc(code).delete();
  return NextResponse.json({ deleted: true, code });
}
