import { Link } from "react-router-dom";
import { MapPin, Users } from "lucide-react";
import { formatMoney, formatDate, categoryColor } from "../../utils/format";
import Badge from "../ui/Badge";

/** Typographic date block used across event cards. */
export function DateBlock({ iso, dark = false }) {
  if (!iso) return null;
  const d = new Date(iso);
  const day = d.getDate();
  const month = d.toLocaleDateString("en-GB", { month: "short" }).toUpperCase();
  return (
    <div
      className={`flex w-12 shrink-0 flex-col items-center rounded-lg py-1.5 ${dark ? "bg-paper/10 text-paper" : "bg-paper-dark text-ink"}`}
    >
      <span className="font-display text-lg font-semibold leading-none">{day}</span>
      <span className="mt-0.5 text-[10px] font-semibold tracking-wider">{month}</span>
    </div>
  );
}

/** Poster-style card used in grids. */
export function EventCard({ event, index = 0 }) {
  return (
    <Link
      to={`/events/${event._id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-ink/8 bg-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift animate-fade-up"
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      <div className="relative aspect-[8/5] overflow-hidden bg-paper-deep">
        {event.imageUrl ? (
          <img
            src={event.imageUrl}
            alt={event.title}
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <EventImageFallback event={event} />
        )}
        <div className="absolute left-3 top-3">
          <Badge className={`${categoryColor(event.category)}`}>{event.category}</Badge>
        </div>
        {event.bookingsCount >= event.capacity && (
          <div className="absolute right-3 top-3">
            <Badge className="bg-ink/85 text-paper" dot>Sold out</Badge>
          </div>
        )}
      </div>

      <div className="flex flex-1 gap-3.5 p-4">
        <DateBlock iso={event.date} />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-display text-[15px] font-semibold leading-snug text-ink transition-colors group-hover:text-flame">
            {event.title}
          </h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-ink-faint">
            <MapPin size={12} className="shrink-0" />
            <span className="truncate">
              {event.venue}, {event.city}
            </span>
          </p>
          <div className="mt-2.5 flex items-center justify-between">
            <span className={`text-sm font-semibold ${event.price === 0 ? "text-emerald-600" : "text-ink"}`}>
              {formatMoney(event.price)}
            </span>
            {event.bookingsCount !== undefined && (
              <span className="flex items-center gap-1 text-[11px] text-ink-faint">
                <Users size={12} />
                {event.bookingsCount} going
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

/** Branded gradient fallback when an event has no image. */
export function EventImageFallback({ event }) {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-flame via-flame-deep to-ink-dark text-paper/90">
      <svg width="44" height="44" viewBox="0 0 32 32" aria-hidden>
        <rect x="2" y="6" width="28" height="20" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="16" cy="16" r="3.5" fill="currentColor" />
      </svg>
      <span className="px-4 text-center font-display text-sm font-medium opacity-90">{event.category}</span>
    </div>
  );
}

/** Horizontal row variant for list layouts / dashboards. */
export function EventRow({ event, right, onClick }) {
  const content = (
    <>
      <div className="relative hidden h-full min-h-[88px] w-32 shrink-0 overflow-hidden bg-paper-deep sm:block">
        {event.imageUrl ? (
          <img src={event.imageUrl} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <EventImageFallback event={event} />
        )}
        {event.bookingsCount >= event.capacity && (
          <div className="absolute right-2 top-2">
            <Badge className="bg-ink/85 text-paper" dot>Sold out</Badge>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 py-1 sm:py-0">
        <div className="flex items-start gap-3">
          <DateBlock iso={event.date} />
          <div className="min-w-0">
            <h3 className="line-clamp-1 font-display text-[15px] font-semibold leading-snug text-ink">{event.title}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-faint">
              <MapPin size={12} className="shrink-0" />
              <span className="truncate">{event.venue}, {event.city}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 pl-15 sm:pl-0">
          <Badge className={categoryColor(event.category)}>{event.category}</Badge>
          <span className={`text-sm font-semibold ${event.price === 0 ? "text-emerald-600" : "text-ink"}`}>
            {formatMoney(event.price)}
          </span>
        </div>
      </div>
      {right && <div className="flex shrink-0 items-center">{right}</div>}
    </>
  );

  if (onClick) {
    return (
      <button onClick={onClick} className="flex w-full gap-4 rounded-xl border border-ink/8 bg-white p-3 text-left shadow-soft transition-all hover:shadow-lift">
        {content}
      </button>
    );
  }

  return (
    <Link
      to={`/events/${event._id}`}
      className="flex w-full gap-4 rounded-xl border border-ink/8 bg-white p-3 text-left shadow-soft transition-all hover:shadow-lift"
    >
      {content}
    </Link>
  );
}
