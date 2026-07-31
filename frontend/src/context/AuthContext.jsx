import { createContext, useContext, useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import {
  auth,
  isFirebaseConfigured,
  registerWithEmail,
  loginWithEmail,
  loginWithGoogle,
  createSession,
  onAuthStateChanged,
  signOut as firebaseSignOut,
} from "../services/auth";
import { userService } from "../services";
import { getApiError } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Track the Firebase auth state.
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setInitializing(false);
      return undefined;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setAuthError(null);
        setInitializing(false);
      }
    });
    return unsubscribe;
  }, []);

  // Fetch the app profile whenever the Firebase user changes.
  useEffect(() => {
    if (!firebaseUser) {
      setProfile(null);
      setAuthError(null);
      return undefined;
    }

    let active = true;
    createSession()
      .then((p) => {
        if (active) {
          setProfile(p);
          setAuthError(null);
        }
      })
      .catch((err) => {
        if (!active) return;
        const status = err?.response?.status;
        let message;
        if (status === 503) {
          message = "Backend authentication is not configured yet. Check the backend service account.";
        } else if (status === 401) {
          message = "Your session is invalid. Please sign in again.";
        } else {
          message = getApiError(err, "Could not load your profile from the server.");
        }
        toast.error(message);
        setAuthError(message);
      })
      .finally(() => {
        if (active) setInitializing(false);
      });

    return () => {
      active = false;
    };
  }, [firebaseUser]);

  // Global handler: the API interceptor fires this when a token refresh fails.
  useEffect(() => {
    const onExpired = () => {
      toast.error("Your session expired. Please sign in again.");
      firebaseSignOut(auth).catch(() => {});
    };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const login = useCallback(
    async (email, password) => {
      setBusy(true);
      try {
        await loginWithEmail(email, password);
      } catch (err) {
        const map = {
          "auth/invalid-credential": "Wrong email or password.",
          "auth/user-not-found": "No account found with this email.",
          "auth/wrong-password": "Wrong password.",
          "auth/too-many-requests": "Too many attempts — try again in a minute.",
        };
        throw new Error(map[err.code] || err.message);
      } finally {
        setBusy(false);
      }
    },
    []
  );

  const register = useCallback(async (name, email, password) => {
    setBusy(true);
    try {
      await registerWithEmail(name, email, password);
    } catch (err) {
      const map = {
        "auth/email-already-in-use": "An account with this email already exists.",
        "auth/weak-password": "Password must be at least 6 characters.",
        "auth/invalid-email": "Please enter a valid email address.",
      };
      throw new Error(map[err.code] || err.message);
    } finally {
      setBusy(false);
    }
  }, []);

  const loginWithGoogleAccount = useCallback(async () => {
    setBusy(true);
    try {
      await loginWithGoogle();
    } finally {
      setBusy(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await firebaseSignOut(auth);
  }, []);

  const updateProfile = useCallback(
    async (payload) => {
      try {
        const updated = await userService.updateMe(payload);
        setProfile(updated);
        toast.success("Profile updated");
        return updated;
      } catch (err) {
        toast.error(getApiError(err));
        throw err;
      }
    },
    []
  );

  const value = {
    firebaseUser,
    profile,
    isAuthenticated: Boolean(firebaseUser),
    isAdmin: profile?.role === "admin",
    initializing,
    busy,
    authError,
    login,
    register,
    loginWithGoogleAccount,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
