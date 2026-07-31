import { Star } from "lucide-react";
import { useState } from "react";

/** Read-only rating display. */
export function Stars({ value = 0, count, size = 14, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      <span className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`} role="img">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            size={size}
            className={i <= Math.round(value) ? "fill-amber-400 text-amber-400" : "fill-ink/10 text-ink/10"}
            aria-hidden
          />
        ))}
      </span>
      {count !== undefined && <span className="text-xs text-ink-faint">({count})</span>}
    </span>
  );
}

/** Interactive rating picker for review forms. */
export function RatingPicker({ value = 0, onChange, size = 26 }) {
  const [hover, setHover] = useState(0);
  const active = hover || value;

  return (
    <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i} star${i > 1 ? "s" : ""}`}
          className="rounded p-0.5 transition-transform duration-100 hover:scale-110"
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(i)}
        >
          <Star
            size={size}
            className={
              i <= active ? "fill-amber-400 text-amber-400 transition-colors" : "fill-ink/10 text-ink/10 transition-colors"
            }
          />
        </button>
      ))}
      <span className="ml-2 text-sm font-medium text-ink-soft">{value ? `${value}/5` : "Tap to rate"}</span>
    </div>
  );
}
