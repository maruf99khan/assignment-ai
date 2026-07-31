import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import { auth } from "../firebase/auth";
import { isFirebaseConfigured } from "../firebase/firebase";
import api from "./api";

export { auth, isFirebaseConfigured, onAuthStateChanged, signOut };

export function registerWithEmail(name, email, password) {
  return createUserWithEmailAndPassword(auth, email, password).then((cred) =>
    updateProfile(cred.user, { displayName: name })
  );
}

export function loginWithEmail(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return signInWithPopup(auth, provider);
}

/** Exchange the Firebase ID token for the app profile (roles etc). */
export async function createSession() {
  const user = auth.currentUser;
  if (!user) return null;
  const idToken = await user.getIdToken();
  const { data } = await api.post("/auth/session", { idToken });
  return data.data;
}
