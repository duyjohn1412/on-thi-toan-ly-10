import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import {
  getAdminDb,
  isFirebaseAdminConfigured,
  verifyAdminRequest,
} from '@/lib/firebase-admin';
import { verifyFetchMetadata } from '@/lib/security';

export const runtime = 'nodejs';

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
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

  const { id } = await context.params;
  if (!id || id.length > 128) {
    return NextResponse.json({ error: 'ID bài nộp không hợp lệ.' }, { status: 400 });
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ error: 'Firestore unavailable.' }, { status: 503 });
  }

  await db.collection('submissions').doc(id).delete();
  return NextResponse.json({ deleted: true, id });
}
