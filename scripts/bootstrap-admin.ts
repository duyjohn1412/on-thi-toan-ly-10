import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * One-time script to provision the Admin account in Firebase Auth (with custom claim admin=true)
 * and create the corresponding admins/{uid} document in Firestore.
 *
 * Usage:
 *   $env:ADMIN_PASSWORD="YourStrongPassword"; npx.cmd tsx scripts/bootstrap-admin.ts
 */
function loadLocalEnv() {
  try {
    const envPath = path.resolve(process.cwd(), '.env.local');
    const content = readFileSync(envPath, 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  } catch {
    // ignore if .env.local not present
  }
}

async function main() {
  loadLocalEnv();

  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    console.error(
      'Missing FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, or FIREBASE_PRIVATE_KEY in environment / .env.local.'
    );
    process.exit(1);
  }

  const adminEmail = process.env.ADMIN_EMAIL || 'banhtrang1x23@gmail.com';
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (getApps().length === 0) {
    initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
      projectId,
    });
  }

  const auth = getAuth();
  const db = getFirestore();

  let user;
  try {
    user = await auth.getUserByEmail(adminEmail);
    console.log(`Found existing Firebase Auth user: ${user.uid} (${adminEmail})`);
  } catch {
    if (!adminPassword || adminPassword.length < 8) {
      console.error(
        `User ${adminEmail} does not exist yet. Provide ADMIN_PASSWORD (>= 8 chars) to create it.`
      );
      process.exit(1);
    }
    user = await auth.createUser({
      email: adminEmail,
      password: adminPassword,
      emailVerified: true,
      displayName: 'Admin Ôn Thi Toán Lí 10',
    });
    console.log(`Created new Firebase Auth Admin user: ${user.uid} (${adminEmail})`);
  }

  await auth.setCustomUserClaims(user.uid, { admin: true });
  await db.collection('admins').doc(user.uid).set(
    {
      email: adminEmail,
      role: 'admin',
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  console.log(`PASS: Custom claim { admin: true } and Firestore admins/${user.uid} provisioned.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
