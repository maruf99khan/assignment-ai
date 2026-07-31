import admin, { isFirebaseConfigured } from "../config/firebase.js";
import { findOrCreateUser } from "../utils/userProvisioning.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * Verifies the Firebase ID token sent as `Authorization: Bearer <token>`
 * and attaches the MongoDB user document to `req.user`.
 * Unknown users (e.g. a fresh Google sign-in) are provisioned on the fly
 * via the shared findOrCreateUser utility.
 */
export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) throw new AppError(401, "You need to be logged in to access this resource");

  if (!isFirebaseConfigured()) {
    throw new AppError(
      503,
      "Server authentication is not configured. Set FIREBASE_SERVICE_ACCOUNT in backend/.env."
    );
  }

  let decoded;
  try {
    decoded = await admin.auth().verifyIdToken(token);
  } catch {
    throw new AppError(401, "Your session has expired. Please sign in again.");
  }

  const user = await findOrCreateUser(decoded);

  if (!user.isActive) {
    throw new AppError(403, "This account has been deactivated. Please contact support.");
  }

  req.user = user;
  next();
});

export default protect;
