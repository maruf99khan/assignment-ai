import { TriangleAlert, RefreshCw } from "lucide-react";
import { getApiError } from "../../services/api";

export default function ErrorState({ error, onRetry, className = "" }) {
  return (
    <div className={`flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/60 px-6 py-14 text-center ${className}`}>
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-red-100 text-red-600">
        <TriangleAlert size={22} aria-hidden />
      </div>
      <h3 className="font-display text-lg font-semibold text-ink">Something went wrong</h3>
      <p className="mt-1.5 max-w-sm text-sm text-ink-soft">{getApiError(error)}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink/30"
        >
          <RefreshCw size={15} aria-hidden /> Try again
        </button>
      )}
    </div>
  );
}
