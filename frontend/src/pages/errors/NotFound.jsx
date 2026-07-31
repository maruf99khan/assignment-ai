import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-7xl font-semibold text-flame sm:text-8xl">404</p>
      <h1 className="mt-4 font-display text-2xl font-semibold sm:text-3xl">This page got lost between events</h1>
      <p className="mt-2 max-w-md text-sm text-ink-soft">
        The page you're looking for doesn't exist or has been moved. Let's get you back to the good stuff.
      </p>
      <div className="mt-7 flex gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink/85"
        >
          <Compass size={15} aria-hidden /> Go home
        </Link>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 rounded-xl border border-ink/15 px-5 py-2.5 text-sm font-medium transition-colors hover:border-ink/35"
        >
          Browse events
        </Link>
      </div>
    </div>
  );
}
