import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X, MapPin } from "lucide-react";
import { eventService } from "../../services";
import { useDebounce } from "../../hooks/useDebounce";
import { useFetch } from "../../hooks/useFetch";
import PageHeader from "../../components/common/PageHeader";
import { EventCard } from "../../components/common/EventCard";
import { EventCardSkeleton } from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import Pagination from "../../components/ui/Pagination";
import { categoryColor } from "../../utils/format";

export default function Events() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const city = searchParams.get("city") || "";
  const priceMax = searchParams.get("priceMax") || "";
  const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);

  const [input, setInput] = useState(q);
  const debouncedQ = useDebounce(input, 350);

  // Keep the input in sync with the URL when navigating back/forward.
  useEffect(() => {
    setInput(q);
  }, [q]);

  // Sync the debounced input back into the URL (replaces URLSearchParams wholesale).
  useEffect(() => {
    if (debouncedQ === q) return;
    const next = new URLSearchParams(searchParams);
    if (debouncedQ) next.set("q", debouncedQ);
    else next.delete("q");
    next.delete("page");
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ]);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const params = { page, limit: 9 };
    if (q) params.q = q;
    if (category) params.category = category;
    if (city) params.city = city;
    if (priceMax) params.priceMax = priceMax;

    eventService
      .list(params)
      .then((res) => {
        if (active) setResult(res);
      })
      .catch((err) => {
        if (active) setError(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [q, category, city, priceMax, page]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    setSearchParams(next);
  };

  const clearAll = () => {
    setInput("");
    setSearchParams(new URLSearchParams());
    setFiltersOpen(false);
  };

  const { data: cityOptions } = useFetch(() => eventService.cities(), []);

  const hasFilters = Boolean(q || category || city || priceMax);

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Explore"
        title="All events"
        description={`${result?.meta?.total ?? "…"} upcoming ${result?.meta?.total === 1 ? "event" : "events"} across the country. Search, filter and grab a ticket before they sell out.`}
        breadcrumb={[{ label: "Events" }]}
      />

      {/* Filter bar */}
      <div className="border-b border-ink/8 bg-white/70 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden />
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Search by name, venue or city…"
                className="w-full rounded-xl border border-ink/15 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-flame focus:outline-none focus:ring-2 focus:ring-flame/25"
                aria-label="Search events"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setFiltersOpen((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                  filtersOpen || hasFilters ? "border-ink bg-ink text-paper" : "border-ink/15 bg-white text-ink-soft hover:border-ink/30"
                }`}
                aria-expanded={filtersOpen}
              >
                <SlidersHorizontal size={15} aria-hidden />
                Filters
                {hasFilters && <span className="size-1.5 rounded-full bg-flame" aria-hidden />}
              </button>
              {hasFilters && (
                <button
                  onClick={clearAll}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
                >
                  <X size={14} aria-hidden /> Clear
                </button>
              )}
            </div>
          </div>

          {filtersOpen && (
            <div className="animate-fade-in mt-4 grid gap-3 rounded-xl border border-ink/10 bg-white p-4 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-ink-soft">Category</span>
                <select
                  value={category}
                  onChange={(e) => setParam("category", e.target.value)}
                  className="w-full rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm focus:border-flame focus:outline-none"
                >
                  <option value="">All categories</option>
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-ink-soft">City</span>
                <select
                  value={city}
                  onChange={(e) => setParam("city", e.target.value)}
                  className="w-full rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm focus:border-flame focus:outline-none"
                >
                  <option value="">All cities</option>
                  {(cityOptions || []).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-ink-soft">Max price</span>
                <select
                  value={priceMax}
                  onChange={(e) => setParam("priceMax", e.target.value)}
                  className="w-full rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm focus:border-flame focus:outline-none"
                >
                  <option value="">Any price</option>
                  <option value="0">Free only</option>
                  <option value="300">Under ৳300</option>
                  <option value="500">Under ৳500</option>
                  <option value="1000">Under ৳1,000</option>
                </select>
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <EventCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <ErrorState error={error} onRetry={() => window.location.reload()} />
        ) : result.data.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No events match your search"
            description="Try a different keyword, or clear the filters to see everything coming up."
            action={
              <button
                onClick={clearAll}
                className="rounded-xl bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink/85"
              >
                Clear all filters
              </button>
            }
          />
        ) : (
          <>
            {/* Active filter chips */}
            {hasFilters && (
              <div className="mb-6 flex flex-wrap items-center gap-2 text-xs">
                {q && (
                  <FilterChip label={`“${q}”`} onClear={() => setParam("q", "")} />
                )}
                {category && (
                  <FilterChip label={category} className={categoryColor(category)} onClear={() => setParam("category", "")} />
                )}
                {city && <FilterChip label={city} onClear={() => setParam("city", "")} />}
                {priceMax === "0" && <FilterChip label="Free" onClear={() => setParam("priceMax", "")} />}
                {priceMax && priceMax !== "0" && (
                  <FilterChip label={`Under ৳${Number(priceMax).toLocaleString("en-IN")}`} onClear={() => setParam("priceMax", "")} />
                )}
                <span className="text-ink-faint">
                  {result.meta.total} result{result.meta.total !== 1 && "s"}
                </span>
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {result.data.map((event, i) => (
                <EventCard key={event._id} event={event} index={i} />
              ))}
            </div>

            <Pagination
              className="mt-10"
              page={page}
              totalPages={result.meta.totalPages}
              onChange={(p) => setParam("page", p)}
            />
          </>
        )}
      </div>
    </div>
  );
}

function FilterChip({ label, onClear, className = "bg-paper-dark text-ink-soft" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium ${className}`}>
      {label}
      <button onClick={onClear} className="opacity-60 transition-opacity hover:opacity-100" aria-label={`Remove ${label} filter`}>
        <X size={12} />
      </button>
    </span>
  );
}

const CATEGORY_OPTIONS = [
  "Music", "Conference", "Workshop", "Tech", "Food & Drink",
  "Sports & Fitness", "Art & Culture", "Community", "Networking", "Entertainment",
];
