import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  CalendarDays,
  Ticket,
  ArrowRight,
  Sparkles,
  Music,
  GraduationCap,
  Users,
  Coffee,
  Lightbulb,
  Heart,
} from "lucide-react";
import { eventService, reviewService } from "../../services";
import { useFetch } from "../../hooks/useFetch";
import { EventCard, EventRow, EventImageFallback } from "../../components/common/EventCard";
import { Stars } from "../../components/ui/Stars";
import Avatar from "../../components/ui/Avatar";
import { EventCardSkeleton, RowSkeleton } from "../../components/ui/Skeleton";
import { formatMoney, formatDate } from "../../utils/format";

const CATEGORY_META = {
  Music: { icon: Music },
  Conference: { icon: GraduationCap },
  Workshop: { icon: Lightbulb },
  Tech: { icon: Sparkles },
  "Food & Drink": { icon: Coffee },
  Community: { icon: Heart },
  Networking: { icon: Users },
};

export default function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const { data: eventsData } = useFetch(
    () => eventService.list({ limit: 6, page: 1 }),
    []
  );
  const { data: categories } = useFetch(() => eventService.categories(), []);
  const { data: cities } = useFetch(() => eventService.cities(), []);
  const { data: reviews } = useFetch(() => reviewService.latest(4), []);

  const events = eventsData?.data || [];
  const upcoming = useMemo(
    () => events.filter((e) => new Date(e.date) > new Date()).sort((a, b) => new Date(a.date) - new Date(b.date)),
    [events]
  );
  const featured = upcoming[0];
  const nextFour = upcoming.slice(1, 5);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (selectedCategory) params.set("category", selectedCategory);
    navigate(`/events?${params.toString()}`);
  };

  return (
    <div className="animate-fade-in">
      {/* ===== Hero ===== */}
      <section className="relative overflow-hidden bg-ink-dark text-paper">
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent, transparent 49px, #FAF6F0 49px, #FAF6F0 50px), repeating-linear-gradient(90deg, transparent, transparent 49px, #FAF6F0 49px, #FAF6F0 50px)",
          }}
        />
        <div className="absolute -left-32 top-1/3 size-[420px] rounded-full bg-flame/30 blur-3xl" />
        <div className="absolute -right-24 -top-24 size-[380px] rounded-full bg-flame-deep/25 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-paper/15 bg-paper/5 px-3.5 py-1.5 text-xs font-medium text-paper/80">
              <span className="size-1.5 rounded-full bg-flame" aria-hidden />
              Live in {cities?.length || "several"} cities across Bangladesh
            </p>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              The city is full of <em className="italic text-flame">things to do</em>. We find them for you.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-paper/65 sm:text-lg">
              Happening gathers live music, workshops, tech talks and community events into one
              place — so the next great evening is always one search away.
            </p>

            {/* Search */}
            <form
              onSubmit={handleSearch}
              className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row"
              role="search"
            >
              <div className="relative flex-1">
                <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Try “hackathon”, “yoga”, “rock”…"
                  className="w-full rounded-xl border border-paper/15 bg-white py-3.5 pl-11 pr-4 text-sm text-ink placeholder:text-ink-faint shadow-lift focus:outline-none focus:ring-2 focus:ring-flame"
                  aria-label="Search events"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="rounded-xl border border-paper/15 bg-white px-4 py-3.5 text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-flame"
                aria-label="Filter by category"
              >
                <option value="">All categories</option>
                {(categories || []).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-flame px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-flame-deep"
              >
                Search <ArrowRight size={16} aria-hidden />
              </button>
            </form>

            {/* Quick category links */}
            <div className="mt-7 flex flex-wrap gap-2">
              {(categories || []).slice(0, 7).map((c) => (
                <Link
                  key={c}
                  to={`/events?category=${encodeURIComponent(c)}`}
                  className="rounded-full border border-paper/15 px-3.5 py-1.5 text-xs font-medium text-paper/75 transition-colors hover:border-flame hover:text-flame"
                >
                  {c}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== Featured + next up ===== */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-flame">What's on</p>
            <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Featured & next up
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-flame"
          >
            Browse everything <ArrowRight size={15} aria-hidden />
          </Link>
        </div>

        {!events ? (
          <div className="mt-8 grid gap-5 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <EventCardSkeleton />
            </div>
            <div className="space-y-4 lg:col-span-3">
              <RowSkeleton count={3} />
            </div>
          </div>
        ) : upcoming.length === 0 ? (
          <p className="mt-8 rounded-xl border border-dashed border-ink/15 p-10 text-center text-sm text-ink-faint">
            No upcoming events right now — check back soon.
          </p>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-5 lg:gap-8">
            {/* Featured poster */}
            <div className="lg:col-span-2">
              <Link
                to={`/events/${featured._id}`}
                className="group block overflow-hidden rounded-2xl border border-ink/8 bg-white shadow-soft transition-all duration-200 hover:shadow-lift"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-paper-deep">
                  {featured.imageUrl ? (
                    <img
                      src={featured.imageUrl}
                      alt={featured.title}
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <EventImageFallback event={featured} />
                  )}
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-ink/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-paper backdrop-blur">
                    <Sparkles size={12} aria-hidden /> Featured
                  </span>
                </div>
                <div className="space-y-3 p-6">
                  <div className="flex items-center gap-2 text-xs text-ink-faint">
                    <CalendarDays size={13} />
                    {formatDate(featured.date)}
                    <span aria-hidden>·</span>
                    <MapPin size={13} />
                    {featured.city}
                  </div>
                  <h3 className="font-display text-xl font-semibold leading-snug group-hover:text-flame transition-colors">
                    {featured.title}
                  </h3>
                  <p className="line-clamp-2 text-sm leading-relaxed text-ink-soft">{featured.description}</p>
                  <div className="flex items-center justify-between border-t border-ink/8 pt-4">
                    <span className="text-lg font-semibold">
                      {featured.price === 0 ? (
                        <span className="text-emerald-600">Free</span>
                      ) : (
                        formatMoney(featured.price)
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-flame">
                      <Ticket size={15} aria-hidden /> Get tickets
                    </span>
                  </div>
                </div>
              </Link>
            </div>

            {/* Next up list */}
            <div className="space-y-4 lg:col-span-3">
              {nextFour.length === 0 ? (
                <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-ink/15 p-10 text-sm text-ink-faint">
                  More events landing soon.
                </div>
              ) : (
                nextFour.map((event) => <EventRow key={event._id} event={event} />)
              )}
            </div>
          </div>
        )}
      </section>

      {/* ===== Browse by category ===== */}
      <section className="border-y border-ink/8 bg-paper-dark/50">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-flame">Categories</p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Pick a mood
              </h2>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {(categories || []).slice(0, 6).map((c) => {
              const meta = CATEGORY_META[c] || { icon: Sparkles };
              const Icon = meta.icon;
              const count = events.filter((e) => e.category === c).length;
              return (
                <Link
                  key={c}
                  to={`/events?category=${encodeURIComponent(c)}`}
                  className="group flex flex-col gap-3 rounded-xl border border-ink/8 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <span className="flex size-10 items-center justify-center rounded-lg bg-flame-ghost text-flame transition-colors group-hover:bg-flame group-hover:text-white">
                    <Icon size={19} aria-hidden />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{c}</span>
                    <span className="mt-0.5 block text-xs text-ink-faint">
                      {count} {count === 1 ? "event" : "events"} this week
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== How it works ===== */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-flame">How it works</p>
          <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            From discovery to doorstep in three steps
          </h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              n: "01",
              title: "Discover",
              text: "Search by category, city or mood. Every event lists real venue, price and remaining seats — nothing vague.",
            },
            {
              n: "02",
              title: "Book in seconds",
              text: "Sign in with email or Google and grab your tickets. Instant confirmation, no checkout page maze.",
            },
            {
              n: "03",
              title: "Show up & review",
              text: "Get reminded, attend, then rate and review the event so the next person knows what to expect.",
            },
          ].map((step) => (
            <div key={step.n} className="relative rounded-xl border border-ink/8 bg-white p-6 shadow-soft">
              <span className="font-display text-3xl font-semibold text-flame/25">{step.n}</span>
              <h3 className="mt-3 font-display text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Real numbers band ===== */}
      {eventsData && (
        <section className="bg-ink-dark text-paper">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
            {[
              { value: eventsData.meta?.total ?? 0, label: "events listed" },
              { value: cities?.length ?? 0, label: "cities covered" },
              { value: reviews?.length ?? 0, label: "reviews from attendees" },
              { value: 3, label: "steps to a great night out" },
            ].map((s, i) => (
              <div key={s.label} className="flex flex-col items-center py-4 text-center">
                <p className="font-display text-3xl font-semibold text-flame sm:text-4xl">{s.value}</p>
                <p className="mt-1.5 text-xs uppercase tracking-wider text-paper/50">{s.label}</p>
                {i < 3 && <span className="sr-only">·</span>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== Latest reviews ===== */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-flame">Word on the street</p>
            <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              What attendees are saying
            </h2>
          </div>
        </div>

        {!reviews ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <RowSkeleton count={2} />
          </div>
        ) : reviews.length === 0 ? (
          <p className="mt-8 rounded-xl border border-dashed border-ink/15 p-10 text-center text-sm text-ink-faint">
            No reviews yet — attend an event and be the first to share your experience.
          </p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {reviews.map((r, i) => (
              <figure
                key={r._id}
                className="rounded-xl border border-ink/8 bg-white p-6 shadow-soft animate-fade-up"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <Stars value={r.rating} />
                <blockquote className="mt-3 text-sm leading-relaxed text-ink-soft">
                  “{r.comment}”
                </blockquote>
                <figcaption className="mt-4 flex items-center gap-3 border-t border-ink/8 pt-4">
                  <Avatar name={r.user?.name} photoURL={r.user?.photoURL} size={32} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{r.user?.name}</p>
                    <Link
                      to={`/events/${r.event?._id}`}
                      className="block truncate text-xs text-flame hover:underline"
                    >
                      {r.event?.title}
                    </Link>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {/* ===== CTA ===== */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-flame px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <div className="absolute -left-16 -top-16 size-56 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-20 -right-10 size-64 rounded-full bg-ink-dark/20 blur-3xl" />
          <h2 className="relative font-display text-2xl font-semibold tracking-tight sm:text-4xl">
            Got an event to share with the city?
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
            Organizers run events through Happening every week. Tell us what you're planning —
            our team will help you get it listed and booked out.
          </p>
          <div className="relative mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/contact"
              className="rounded-xl bg-ink-dark px-6 py-3 text-sm font-semibold text-paper transition-colors hover:bg-black"
            >
              Contact us
            </Link>
            <Link
              to="/events"
              className="rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Explore events
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
