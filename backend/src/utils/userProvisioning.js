import User from "../models/User.js";

/**
 * Finds the local profile for a verified Firebase account, provisioning one
 * on first sign-in. If a seeded demo profile exists for the same email, it is
 * claimed so demo accounts keep their role/bookings.
 *
 * Shared by `authController.createSession` and the `protect` middleware so
 * both paths stay in sync. Returns the saved User document; callers decide
 * when to check `isActive`.
 */
export async function findOrCreateUser(decoded) {
  const email = (decoded.email || "").toLowerCase();

  let user = await User.findOne({ firebaseUid: decoded.uid });

  if (!user) {
    // First-time sign-in (e.g. Google login): create the local profile.
    // If a seeded demo profile already exists for this email, claim it.
    user = await User.findOne({ email, firebaseUid: { $regex: /^seed:/ } });
    if (user) {
      user.firebaseUid = decoded.uid;
      user.name = decoded.name || user.name;
      user.photoURL = decoded.picture || user.photoURL;
      user.provider = decoded.firebase?.sign_in_provider === "google.com" ? "google" : "password";
    } else {
      user = new User({
        firebaseUid: decoded.uid,
        name: decoded.name || email.split("@")[0] || "New member",
        email: email || `${decoded.uid}@firebase.local`,
        photoURL: decoded.picture || "",
        provider: decoded.firebase?.sign_in_provider === "google.com" ? "google" : "password",
      });
    }
    await user.save();
  }

  return user;
}
