import { Link } from "react-router-dom";
import { ShieldX } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Forbidden() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-red-100 text-red-600">
        <ShieldX size={26} aria-hidden />
      </span>
      <h1 className="mt-5 font-display text-2xl font-semibold sm:text-3xl">That area is for admins</h1>
      <p className="mt-2 max-w-md text-sm text-ink-soft">
        Your account doesn't have permission to view this page. If you think this is a mistake,
        contact an administrator.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="rounded-xl bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink/85"
        >
          Back to home
        </Link>
        {isAuthenticated && (
          <Link
            to="/dashboard"
            className="rounded-xl border border-ink/15 bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink/35"
          >
            Go to your dashboard
          </Link>
        )}
      </div>
    </div>
  );
}
