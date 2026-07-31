import fs from "node:fs";
import admin from "firebase-admin";

/**
 * Initializes the Firebase Admin SDK using the service account.
 * Three supported configuration modes (see backend/.env.example):
 *   1. FIREBASE_SERVICE_ACCOUNT          — raw service account JSON
 *   2. FIREBASE_SERVICE_ACCOUNT_BASE64   — base64 encoded JSON
 *   3. GOOGLE_APPLICATION_CREDENTIALS    — path to the JSON file
 */
function loadServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    } catch {
      console.error("[firebase] FIREBASE_SERVICE_ACCOUNT is not valid JSON");
    }
  }

  if (process.env.FIREBASE_SERVICE_ACCOUNT_BASE64) {
    try {
      return JSON.parse(
        Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64, "base64").toString("utf8")
      );
    } catch {
      console.error("[firebase] FIREBASE_SERVICE_ACCOUNT_BASE64 could not be decoded");
    }
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    const p = process.env.GOOGLE_APPLICATION_CREDENTIALS;
    if (fs.existsSync(p)) {
      return JSON.parse(fs.readFileSync(p, "utf8"));
    }
    console.error(`[firebase] service account file not found: ${p}`);
  }

  return null;
}

export function initFirebase() {
  if (admin.apps.length > 0) return true;

  const serviceAccount = loadServiceAccount();
  if (!serviceAccount) {
    console.warn(
      "[firebase] no service account configured — token verification is disabled. " +
        "Set FIREBASE_SERVICE_ACCOUNT (or GOOGLE_APPLICATION_CREDENTIALS) in backend/.env."
    );
    return false;
  }

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
  console.log(`[firebase] admin SDK ready (project: ${serviceAccount.project_id})`);
  return true;
}

export function isFirebaseConfigured() {
  return admin.apps.length > 0;
}

export default admin;
