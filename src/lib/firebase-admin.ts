import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import type { NextRequest } from 'next/server';

function stripQuotes(val: string | undefined): string {
  if (!val) return '';
  const trimmed = val.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function getServiceAccountConfig() {
  const projectId = stripQuotes(
    process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  );
  const clientEmail = stripQuotes(process.env.FIREBASE_CLIENT_EMAIL);
  const privateKey = stripQuotes(process.env.FIREBASE_PRIVATE_KEY).replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }

  return { projectId, clientEmail, privateKey };
}

export function isFirebaseAdminConfigured(): boolean {
  return getServiceAccountConfig() !== null;
}

function getAdminApp(): App | null {
  if (getApps().length > 0) {
    return getApps()[0];
  }
  const sa = getServiceAccountConfig();
  if (!sa) return null;

  try {
    return initializeApp({
      credential: cert(sa),
      projectId: sa.projectId,
    });
  } catch (err) {
    console.error('Firebase Admin initialization failed:', err);
    return null;
  }
}

export function getAdminAuth(): Auth | null {
  const app = getAdminApp();
  if (!app) return null;
  return getAuth(app);
}

export function getAdminDb(): Firestore | null {
  const app = getAdminApp();
  if (!app) return null;
  return getFirestore(app);
}

export function getAllowedAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS || 'banhtrang1x23@gmail.com';
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function verifyAdminRequest(
  req: NextRequest
): Promise<{ uid: string; email: string } | null> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;

  const adminAuth = getAdminAuth();
  if (!adminAuth) return null;

  try {
    const decoded = await adminAuth.verifyIdToken(token, true);
    const email = (decoded.email || '').toLowerCase();
    const allowedEmails = getAllowedAdminEmails();

    if (decoded.admin === true || (email && allowedEmails.includes(email))) {
      return { uid: decoded.uid, email };
    }

    const db = getAdminDb();
    if (db) {
      const adminSnap = await db.collection('admins').doc(decoded.uid).get();
      if (adminSnap.exists) {
        return { uid: decoded.uid, email };
      }
    }

    return null;
  } catch {
    return null;
  }
}

export async function verifyStudentToken(req: NextRequest): Promise<string | null> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;

  const adminAuth = getAdminAuth();
  if (!adminAuth) return null;

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    return decoded.uid;
  } catch {
    return null;
  }
}
