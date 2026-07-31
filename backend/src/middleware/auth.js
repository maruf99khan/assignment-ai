import admin, { isFirebaseConfigured } from "../config/firebase.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * Verifies the Firebase ID token sent as `Authorization: Bearer <token>`
 * and attaches the MongoDB user document to `req.user`.
 * Unknown users (e.g. a fresh Google sign-in) are provisioned on the fly.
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

  let user = await User.findOne({ firebaseUid: decoded.uid });

  if (!user) {
    // First-time sign-in (e.g. Google login): create the local profile.
    // If a seeded demo profile already exists for this email, claim it
    // so demo accounts keep their role/bookings.
    const email = (decoded.email || "").toLowerCase();
    user = await User.findOne({ email, firebaseUid: { $regex: /^seed:/ } });
    if (user) {
      user.firebaseUid = decoded.uid;
      user.name = decoded.name || user.name;
      user.photoURL = decoded.picture || user.photoURL;
      user.provider = decoded.firebase?.sign_in_provider === "google.com" ? "google" : "password";
      await user.save();
    } else {
      user = await User.create({
        firebaseUid: decoded.uid,
        name: decoded.name || (decoded.email || "").split("@")[0] || "New member",
        email: email || `${decoded.uid}@firebase.local`,
        photoURL: decoded.picture || "",
        provider: decoded.firebase?.sign_in_provider === "google.com" ? "google" : "password",
      });
    }
  }

  if (!user.isActive) {
    throw new AppError(403, "This account has been deactivated. Please contact support.");
  }

  req.user = user;
  next();
});

export default protect;
