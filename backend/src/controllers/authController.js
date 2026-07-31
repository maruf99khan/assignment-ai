import admin, { isFirebaseConfigured } from "../config/firebase.js";
import { findOrCreateUser } from "../utils/userProvisioning.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { ok } from "../utils/apiResponse.js";

/**
 * POST /api/auth/session
 * Exchange a verified Firebase ID token for the app user profile.
 * Called by the frontend after email/password or Google sign-in.
 */
export const createSession = asyncHandler(async (req, res) => {
  const { idToken } = req.body;

  if (!idToken || typeof idToken !== "string") {
    throw new AppError(422, "idToken is required");
  }

  if (!isFirebaseConfigured()) {
    throw new AppError(
      503,
      "Server authentication is not configured. Set FIREBASE_SERVICE_ACCOUNT (or GOOGLE_APPLICATION_CREDENTIALS) in backend/.env."
    );
  }

  let decoded;
  try {
    decoded = await admin.auth().verifyIdToken(idToken);
  } catch {
    throw new AppError(401, "Invalid or expired token. Please sign in again.");
  }

  const email = (decoded.email || "").toLowerCase();
  if (!email) {
    throw new AppError(400, "The Firebase account has no email address");
  }

  const user = await findOrCreateUser(decoded);

  if (!user.isActive) {
    throw new AppError(403, "This account has been deactivated. Please contact support.");
  }

  ok(res, user);
});

export default { createSession };
