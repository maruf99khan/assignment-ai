import { Link, Navigate, useLocation } from "react-router-dom";
import { TriangleAlert } from "lucide-react";
import { FullPageSpinner } from "../ui/Spinner";
import { useAuth } from "../../context/AuthContext";

/** Blocks unauthenticated visitors. */
export function RequireAuth({ children }) {
  const { isAuthenticated, initializing } = useAuth();
  const location = useLocation();

  if (initializing) return <FullPageSpinner label="Checking your session…" />;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }
  return children;
}

/**
 * Blocks non-admins.
 * If the session could not be verified (createSession failed, profile unknown),
 * show an inline error instead of silently bouncing a real admin to /forbidden.
 */
export function RequireAdmin({ children }) {
  const { isAuthenticated, isAdmin, initializing, authError } = useAuth();
  const location = useLocation();

  if (initializing) return <FullPageSpinner label="Checking your session…" />;
  if (authError) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-red-100 text-red-600">
          <TriangleAlert size={22} aria-hidden />
        </div>
        <h3 className="font-display text-lg font-semibold text-ink">Could not verify your session</h3>
        <p className="mt-1.5 max-w-sm text-sm text-ink-soft">
          Could not verify your session — please try signing in again.
        </p>
        <Link
          to="/login"
          state={{ from: location.pathname + location.search }}
          className="mt-5 inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink/30"
        >
          Go to sign in
        </Link>
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }
  if (!isAdmin) return <Navigate to="/forbidden" replace />;
  return children;
}
