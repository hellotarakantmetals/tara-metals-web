import "server-only";
import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

/**
 * Firebase on the server: checks buyers' logins and reads and writes orders (Firestore). Needs a service account:
 * FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY, from Firebase → Project settings → Service accounts.
 * Firestore's own rules deny all browser access, so customer details can only be reached through this server.
 */
export const firebaseAdminConfigured = () =>
  Boolean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY);

function app() {
  if (getApps().length) return getApp();
  return initializeApp({
    credential: cert({
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      // Vercel stores the key's line breaks as "\n".
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    }),
  });
}

export const adminAuth = () => getAuth(app());
export const db = () => getFirestore(app());
