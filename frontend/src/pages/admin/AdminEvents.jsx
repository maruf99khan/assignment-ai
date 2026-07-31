import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { eventService } from "../../services";
import { useDebounce } from "../../hooks/useDebounce";
import { getApiError } from "../../services/api";
import { TableSkeleton } from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import Pagination from "../../components/ui/Pagination";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EventFormModal from "./EventFormModal";
import Badge from "../../components/ui/Badge";
import { formatMoney, formatDate, categoryColor } from "../../utils/format";

export default function AdminEvents() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
  const status = searchParams.get("status") || "";

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 350);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const fetchEvents = () => {
    setLoading(true);
    setError(null);
    const params = { page, limit: 8 };
    if (status) params.status = status;
    if (debouncedQuery.trim()) params.q = debouncedQuery.trim();
    params.includePast = 1; // admins manage past events too

    eventService
      .list(params)
      .then((res) => setResult(res))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  };

  useEffect(fetchEvents, [page, status, debouncedQuery]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    setSearchParams(next);
  };

  const removeEvent = async (id) => {
    setDeleting(id);
    try {
      await eventService.remove(id);
      toast.success("Event deleted — its bookings and reviews were removed too.");
      fetchEvents();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">Events</h1>
          <p className="mt-1 text-sm text-ink-soft">Create, edit and manage every event on the platform.</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-flame px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-flame-deep"
        >
          <Plus size={16} aria-hidden /> New event
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events…"
            className="w-full rounded-xl border border-ink/15 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-flame focus:outline-none focus:ring-2 focus:ring-flame/25"
          />
        </div>
        <div className="flex gap-2">
          {[
            { value: "", label: "All" },
            { value: "published", label: "Published" },
            { value: "draft", label: "Drafts" },
            { value: "cancelled", label: "Cancelled" },
          ].map((s) => (
            <button
              key={s.value}
              onClick={() => setParam("status", s.value)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                status === s.value ? "bg-ink text-paper" : "bg-white border border-ink/15 text-ink-soft hover:border-ink/30"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : error ? (
        <ErrorState error={error} onRetry={fetchEvents} />
      ) : result.data.length === 0 ? (
        <EmptyState
          icon={Search}
          title={debouncedQuery || status ? "No events match your search" : "No events yet"}
          description={
            debouncedQuery || status
              ? "Try a different search term or status filter."
              : "Create your first event — it will appear publicly once published."
          }
          action={
            !debouncedQuery && !status ? (
              <button
                onClick={() => setFormOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-medium text-paper"
              >
                <Plus size={15} aria-hidden /> New event
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-ink/8 bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink/8 bg-paper/60 text-xs uppercase tracking-wider text-ink-faint">
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Capacity</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/6">
                {result.data.map((event) => (
                  <tr key={event._id} className="transition-colors hover:bg-paper/40">
                    <td className="px-4 py-3.5">
                      <Link to={`/events/${event._id}`} className="block max-w-56 truncate font-medium transition-colors hover:text-flame">
                        {event.title}
                      </Link>
                      <p className="text-xs text-ink-faint">
                        {event.venue}, {event.city}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge className={categoryColor(event.category)}>{event.category}</Badge>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-ink-soft">{formatDate(event.date)}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap font-medium">{formatMoney(event.price)}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-ink-soft">
                      {event.bookingsCount} / {event.capacity}
                      {event.bookingsCount >= event.capacity && <span className="ml-1 text-xs text-flame">sold out</span>}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={event.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => {
                            setEditing(event);
                            setFormOpen(true);
                          }}
                          className="rounded-lg p-2 text-ink-faint transition-colors hover:bg-paper-dark hover:text-ink"
                          aria-label={`Edit ${event.title}`}
                        >
                          <Pencil size={15} />
                        </button>
                        <ConfirmDialog
                          trigger={({ open }) => (
                            <button
                              onClick={open}
                              className="rounded-lg p-2 text-ink-faint transition-colors hover:bg-red-50 hover:text-red-600"
                              aria-label={`Delete ${event.title}`}
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                          title="Delete this event?"
                          description={`“${event.title}” will be removed along with all its bookings and reviews. This can't be undone.`}
                          confirmLabel="Delete event"
                          busy={deleting === event._id}
                          onConfirm={() => removeEvent(event._id)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {result && (
        <Pagination
          page={page}
          totalPages={result.meta.totalPages}
          onChange={(p) => setParam("page", p)}
        />
      )}

      {formOpen && (
        <EventFormModal
          event={editing}
          onClose={() => setFormOpen(false)}
          onSaved={() => {
            setFormOpen(false);
            fetchEvents();
          }}
        />
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    published: "bg-emerald-100 text-emerald-800",
    draft: "bg-amber-100 text-amber-800",
    cancelled: "bg-red-100 text-red-700",
  };
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${map[status] || map.published}`}>
      {status}
    </span>
  );
}
