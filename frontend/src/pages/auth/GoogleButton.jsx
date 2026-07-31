import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import { getApiError } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const GOOGLE_SVG = (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
    <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.16 3.57-8.81z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3a7.18 7.18 0 0 1-10.73-3.77H1.28v3.1A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.34 14.32a7.2 7.2 0 0 1 0-4.64v-3.1H1.28a12 12 0 0 0 0 10.84l4.06-3.1z" />
    <path fill="#EA4335" d="M12 4.8c1.76 0 3.34.6 4.58 1.79l3.44-3.44A11.99 11.99 0 0 0 1.28 6.58l4.06 3.1A7.17 7.17 0 0 1 12 4.8z" />
  </svg>
);

export default function GoogleButton({ label }) {
  const { loginWithGoogleAccount, busy } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Relies on the parent page forwarding `location.state` (the `from` target)
  // — Login and Register both carry it through their cross-links.
  const from = location.state?.from || "/dashboard";

  const handle = async () => {
    try {
      await loginWithGoogleAccount();
      toast.success("Signed in with Google!");
      navigate(from, { replace: true });
    } catch (err) {
      const code = err?.code;
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
      toast.error(getApiError(err, "Google sign-in failed. Please try again."));
    }
  };

  return (
    <button
      onClick={handle}
      disabled={busy}
      className="flex w-full items-center justify-center gap-3 rounded-lg border border-ink/15 bg-white py-3 text-sm font-medium text-ink transition-colors hover:border-ink/35 disabled:opacity-60"
    >
      {GOOGLE_SVG}
      {label}
    </button>
  );
}
