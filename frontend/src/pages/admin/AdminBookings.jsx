import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Search, Trash2, CheckCircle2, Ban } from "lucide-react";
import { bookingService } from "../../services";
import { useDebounce } from "../../hooks/useDebounce";
import { getApiError } from "../../services/api";
import { TableSkeleton } from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import Pagination from "../../components/ui/Pagination";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import BookingStatusBadge from "../../components/common/BookingStatusBadge";
import Avatar from "../../components/ui/Avatar";
import { formatMoney, formatDateFull } from "../../utils/format";

export default function AdminBookings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
  const status = searchParams.get("status") || "";

  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 350);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBookings = () => {
    setLoading(true);
    setError(null);
    const params = { page, limit: 10 };
    if (status) params.status = status;
    if (debouncedQuery.trim()) params.search = debouncedQuery.trim();
    bookingService
      .all(params)
      .then((res) => setResult(res))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  };

  useEffect(fetchBookings, [page, status, debouncedQuery]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    setSearchParams(next);
  };

  const setStatus = async (id, nextStatus) => {
    try {
      await bookingService.setStatus(id, nextStatus);
      toast.success(nextStatus === "confirmed" ? "Booking confirmed" : "Booking cancelled");
      fetchBookings();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const remove = async (id) => {
    try {
      await bookingService.remove(id);
      toast.success("Booking record deleted");
      fetchBookings();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Bookings</h1>
        <p className="mt-1 text-sm text-ink-soft">Every ticket sold across all events.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by event name…"
            className="w-full rounded-xl border border-ink/15 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-flame focus:outline-none focus:ring-2 focus:ring-flame/25"
          />
        </div>
        <div className="flex gap-2">
          {[
            { value: "", label: "All" },
            { value: "confirmed", label: "Confirmed" },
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

      {loading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : error ? (
        <ErrorState error={error} onRetry={fetchBookings} />
      ) : result.data.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No bookings found"
          description={debouncedQuery || status ? "Try a different search or filter." : "When users book tickets, they'll appear here."}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-ink/8 bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink/8 bg-paper/60 text-xs uppercase tracking-wider text-ink-faint">
                  <th className="px-4 py-3 font-medium">Attendee</th>
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Tickets</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Booked</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/6">
                {result.data.map((booking) => (
                  <tr key={booking._id} className="transition-colors hover:bg-paper/40">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={booking.user?.name} photoURL={booking.user?.photoURL} size={30} />
                        <div className="min-w-0">
                          <p className="max-w-36 truncate font-medium">{booking.user?.name}</p>
                          <p className="max-w-36 truncate text-xs text-ink-faint">{booking.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="max-w-52 truncate font-medium">{booking.event?.title}</p>
                      <p className="text-xs text-ink-faint">{booking.event?.city}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-ink-soft">{booking.quantity}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap font-medium">{formatMoney(booking.totalPrice)}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-ink-soft">{formatDateFull(booking.createdAt)}</td>
                    <td className="px-4 py-3.5">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-1">
                        {booking.status === "confirmed" ? (
                          <button
                            onClick={() => setStatus(booking._id, "cancelled")}
                            className="rounded-lg p-2 text-ink-faint transition-colors hover:bg-amber-50 hover:text-amber-700"
                            title="Cancel booking"
                            aria-label={`Cancel booking for ${booking.user?.name}`}
                          >
                            <Ban size={15} />
                          </button>
                        ) : (
                          <button
                            onClick={() => setStatus(booking._id, "confirmed")}
                            className="rounded-lg p-2 text-ink-faint transition-colors hover:bg-emerald-50 hover:text-emerald-700"
                            title="Confirm booking"
                            aria-label={`Confirm booking for ${booking.user?.name}`}
                          >
                            <CheckCircle2 size={15} />
                          </button>
                        )}
                        <ConfirmDialog
                          trigger={({ open }) => (
                            <button
                              onClick={open}
                              className="rounded-lg p-2 text-ink-faint transition-colors hover:bg-red-50 hover:text-red-600"
                              title="Delete booking record"
                              aria-label={`Delete booking record for ${booking.user?.name}`}
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                          title="Delete this booking?"
                          description="The booking record will be removed permanently. This doesn't affect the event or the user's account."
                          confirmLabel="Delete record"
                          onConfirm={() => remove(booking._id)}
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
    </div>
  );
}
