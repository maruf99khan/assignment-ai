import { Navigate, useLocation } from "react-router-dom";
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

/** Blocks non-admins. */
export function RequireAdmin({ children }) {
  const { isAuthenticated, isAdmin, initializing } = useAuth();
  const location = useLocation();

  if (initializing) return <FullPageSpinner label="Checking your session…" />;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }
  if (!isAdmin) return <Navigate to="/forbidden" replace />;
  return children;
}
