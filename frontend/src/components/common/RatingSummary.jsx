import { Star } from "lucide-react";

/**
 * Compact rating summary with a distribution bar breakdown
 * (used on the event detail page).
 */
export default function RatingSummary({ rating }) {
  if (!rating || rating.count === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-center">
        <Star size={28} className="text-ink/15" />
        <p className="text-sm text-ink-faint">No reviews yet — be the first to review this event.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 py-4 sm:flex-row sm:justify-center sm:gap-10">
      <div className="text-center">
        <p className="font-display text-5xl font-semibold leading-none">{rating.average.toFixed(1)}</p>
        <div className="mt-2 flex items-center gap-0.5" aria-label={`${rating.average} out of 5 stars`}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Star
              key={i}
              size={15}
              className={i <= Math.round(rating.average) ? "fill-amber-400 text-amber-400" : "fill-ink/10 text-ink/10"}
            />
          ))}
        </div>
        <p className="mt-1.5 text-xs text-ink-faint">{rating.count} review{rating.count !== 1 && "s"}</p>
      </div>

      <div className="w-full max-w-xs space-y-1.5">
        {[5, 4, 3, 2, 1].map((star) => {
          const percent = (rating.counts?.[star] || 0) / rating.count;
          return (
            <div key={star} className="flex items-center gap-2 text-xs text-ink-soft">
              <span className="w-6 shrink-0 text-right tabular-nums">{star}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper-deep">
                <div className="h-full rounded-full bg-amber-400" style={{ width: `${percent * 100}%` }} />
              </div>
              <span className="w-8 shrink-0 tabular-nums text-ink-faint">{rating.counts?.[star] || 0}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
