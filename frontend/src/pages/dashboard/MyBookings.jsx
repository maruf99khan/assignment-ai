import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Ticket, CalendarX2, Star, ArrowRight } from "lucide-react";
import { bookingService } from "../../services";
import { useFetch } from "../../hooks/useFetch";
import { getApiError } from "../../services/api";
import { RowSkeleton } from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import BookingStatusBadge from "../../components/common/BookingStatusBadge";
import { DateBlock } from "../../components/common/EventCard";
import { formatMoney, formatDateFull, isUpcoming } from "../../utils/format";
import { useAuth } from "../../context/AuthContext";

export default function MyBookings() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const { data: bookings, loading, error, refetch } = useFetch(() => bookingService.mine(), []);
  const [cancelling, setCancelling] = useState(null);

  // Admins belong on /admin — take them there instead of the user dashboard.
  useEffect(() => {
    if (isAdmin) navigate("/admin", { replace: true });
  }, [isAdmin, navigate]);

  const cancel = async (id) => {
    setCancelling(id);
    try {
      await bookingService.cancel(id);
      toast.success("Booking cancelled. Tickets released back to the event.");
      refetch();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setCancelling(null);
    }
  };

  if (loading) return <RowSkeleton count={4} />;
  if (error || !Array.isArray(bookings)) {
    return <ErrorState error={error || new Error("Could not load your bookings.")} onRetry={refetch} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">My bookings</h1>
        <p className="mt-1 text-sm text-ink-soft">
          {bookings.length
            ? `You have ${bookings.filter((b) => b.status === "confirmed").length} confirmed booking${bookings.filter((b) => b.status === "confirmed").length === 1 ? "" : "s"}.`
            : "Your tickets will live here."}
        </p>
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No bookings yet"
          description="Find something you like and grab a ticket — it takes less than a minute."
          action={
            <Link
              to="/events"
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink/85"
            >
              Browse events <ArrowRight size={15} aria-hidden />
            </Link>
          }
        />
      ) : (
        <ul className="space-y-4">
          {bookings.map((booking) => {
            const event = booking.event;
            const upcoming = isUpcoming(event?.date);
            return (
              <li
                key={booking._id}
                className="flex flex-col gap-4 rounded-xl border border-ink/8 bg-white p-4 shadow-soft sm:flex-row sm:items-center"
              >
                <div className="relative hidden h-20 w-32 shrink-0 overflow-hidden rounded-lg bg-paper-deep sm:block">
                  {event?.imageUrl ? (
                    <img src={event.imageUrl} alt="" className="size-full object-cover" />
                  ) : (
                    <div className="flex size-full items-center justify-center text-ink-faint">
                      <Ticket size={20} />
                    </div>
                  )}
                  <span className="absolute left-2 top-2">
                    <BookingStatusBadge status={booking.status} />
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <span className="sm:hidden">
                      <BookingStatusBadge status={booking.status} />
                    </span>
                    <Link
                      to={`/events/${event?._id}`}
                      className="line-clamp-1 font-display text-[15px] font-semibold transition-colors hover:text-flame"
                    >
                      {event?.title || "Event removed"}
                    </Link>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-faint">
                    <span>{event ? formatDateFull(event.date) : "—"}</span>
                    {event?.time && <span>{event.time}</span>}
                    {event?.city && <span>{event.city}</span>}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                    <span className="font-medium">{booking.quantity} ticket{booking.quantity > 1 && "s"}</span>
                    <span aria-hidden>·</span>
                    <span className={`font-semibold ${booking.totalPrice === 0 ? "text-emerald-600" : ""}`}>
                      {formatMoney(booking.totalPrice)}
                    </span>
                    <span aria-hidden>·</span>
                    <span className="text-xs text-ink-faint">Booked {new Date(booking.createdAt).toLocaleDateString("en-GB")}</span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:flex-col">
                  <Link
                    to={`/events/${event?._id}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-ink/15 px-3.5 py-2 text-xs font-medium transition-colors hover:border-ink/35"
                  >
                    <Star size={13} aria-hidden /> Review
                  </Link>
                  {booking.status === "confirmed" && upcoming && (
                    <ConfirmDialog
                      trigger={({ open }) => (
                        <button
                          onClick={open}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3.5 py-2 text-xs font-medium text-red-600 transition-colors hover:border-red-300 hover:bg-red-50"
                        >
                          <CalendarX2 size={13} aria-hidden /> Cancel
                        </button>
                      )}
                      title="Cancel this booking?"
                      description="Your tickets will be released back to the event. This can't be undone."
                      confirmLabel="Cancel booking"
                      busy={cancelling === booking._id}
                      onConfirm={() => cancel(booking._id)}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
