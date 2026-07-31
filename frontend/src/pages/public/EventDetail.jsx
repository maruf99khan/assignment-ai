import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  MapPin,
  CalendarDays,
  Clock,
  Users,
  Ticket,
  Minus,
  Plus,
  Star,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";
import { eventService, bookingService, reviewService } from "../../services";
import { useAuth } from "../../context/AuthContext";
import { getApiError } from "../../services/api";
import { formatMoney, formatDateFull, categoryColor } from "../../utils/format";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { Skeleton, RowSkeleton } from "../../components/ui/Skeleton";
import ErrorState from "../../components/ui/ErrorState";
import EmptyState from "../../components/ui/EmptyState";
import { Stars, RatingPicker } from "../../components/ui/Stars";
import Avatar from "../../components/ui/Avatar";
import RatingSummary from "../../components/common/RatingSummary";
import { EventCard, EventImageFallback } from "../../components/common/EventCard";
import Modal from "../../components/ui/Modal";
import { formatRelative } from "../../utils/format";

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, profile } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [reviews, setReviews] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [similar, setSimilar] = useState([]);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const [bookingBusy, setBookingBusy] = useState(false);

  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);

  const [editingReview, setEditingReview] = useState(null);

  const fetchEvent = () => {
    setLoading(true);
    setError(null);
    eventService
      .get(id)
      .then((e) => setEvent(e))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  };

  useEffect(fetchEvent, [id]);

  useEffect(() => {
    if (!id) return undefined;
    let active = true;
    reviewService
      .forEvent(id)
      .then((r) => active && setReviews(r))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let active = true;
    bookingService
      .mine()
      .then((b) => active && setMyBookings(b))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated, id]);

  const myBooking = myBookings.find(
    (b) => b.event?._id === id && b.status === "confirmed"
  );

  const myReview = useMemo(
    () => reviews.find((r) => r.user?._id === profile?._id),
    [reviews, profile]
  );

  const soldOut = event ? event.bookingsCount >= event.capacity : false;
  const finished = event ? new Date(event.date) <= new Date() : false;

  const handleBooking = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/events/${id}` } });
      return;
    }
    setBookingBusy(true);
    try {
      await bookingService.create(id, qty);
      toast.success("Booking confirmed — see you there!");
      setBookingOpen(false);
      setQty(1);
      const fresh = await eventService.get(id);
      setEvent(fresh);
      const mine = await bookingService.mine();
      setMyBookings(mine);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setBookingBusy(false);
    }
  };

  const submitReview = async (rating, comment) => {
    setReviewBusy(true);
    try {
      const created = await reviewService.create(id, rating, comment);
      setReviews((prev) => [created, ...prev]);
      setReviewRating(0);
      setReviewComment("");
      toast.success("Thanks for the feedback!");
      const fresh = await eventService.get(id);
      setEvent(fresh);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setReviewBusy(false);
    }
  };

  const updateReview = async (reviewId, rating, comment) => {
    setReviewBusy(true);
    try {
      const updated = await reviewService.update(reviewId, { rating, comment });
      setReviews((prev) => prev.map((r) => (r._id === reviewId ? updated : r)));
      setEditingReview(null);
      toast.success("Review updated");
      const fresh = await eventService.get(id);
      setEvent(fresh);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setReviewBusy(false);
    }
  };

  const deleteReview = async (reviewId) => {
    try {
      await reviewService.remove(reviewId);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      toast.success("Review deleted");
      const fresh = await eventService.get(id);
      setEvent(fresh);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  if (loading) return <EventDetailSkeleton />;
  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <ErrorState error={error} onRetry={fetchEvent} />
      </div>
    );
  }
  if (!event) return null;

  const rating = event.rating || { average: 0, count: 0 };
  const seatsLeft = event.capacity - event.bookingsCount;
  const canReview = Boolean(myBooking && !myReview && !finished);

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative bg-ink-dark text-paper">
        <div className="absolute inset-0">
          {event.imageUrl && (
            <img src={event.imageUrl} alt="" className="size-full object-cover opacity-40" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-dark via-ink-dark/80 to-ink-dark/50" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-24 sm:px-6 sm:pt-28 lg:px-8">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-paper/60 transition-colors hover:text-paper"
          >
            <ArrowLeft size={14} /> Back
          </button>
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Badge className={categoryColor(event.category)}>{event.category}</Badge>
            {event.status === "cancelled" && <Badge className="bg-red-600 text-white" dot>Cancelled</Badge>}
            {event.status === "draft" && <Badge className="bg-amber-100 text-amber-800" dot>Draft</Badge>}
            {soldOut && <Badge className="bg-paper/15 text-paper" dot>Sold out</Badge>}
            {seatsLeft <= 20 && seatsLeft > 0 && !soldOut && (
              <Badge className="bg-flame text-white" dot>Only {seatsLeft} seats left</Badge>
            )}
          </div>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
            {event.title}
          </h1>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-paper/75">
            <span className="flex items-center gap-2">
              <CalendarDays size={16} className="text-flame" aria-hidden />
              {formatDateFull(event.date)}
            </span>
            {event.time && (
              <span className="flex items-center gap-2">
                <Clock size={16} className="text-flame" aria-hidden /> {event.time}
              </span>
            )}
            <span className="flex items-center gap-2">
              <MapPin size={16} className="text-flame" aria-hidden />
              {event.venue}, {event.city}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
        {/* Main column */}
        <div className="min-w-0 space-y-10">
          {/* Description */}
          <section>
            <h2 className="font-display text-xl font-semibold">About this event</h2>
            <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">
              {event.description}
            </p>
            {event.highlights?.length > 0 && (
              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {event.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2.5 rounded-lg bg-paper-dark/60 px-3.5 py-2.5 text-sm text-ink">
                    <Star size={14} className="shrink-0 text-flame" aria-hidden />
                    {h}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Reviews */}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">
                Reviews <span className="text-sm font-normal text-ink-faint">({rating.count})</span>
              </h2>
              {canReview && (
                <Button size="sm" onClick={() => document.getElementById("review-form")?.scrollIntoView({ behavior: "smooth" })}>
                  <Star size={14} aria-hidden /> Write a review
                </Button>
              )}
            </div>

            <div className="mt-5 rounded-xl border border-ink/8 bg-white shadow-soft">
              <RatingSummary rating={{ ...rating, counts: buildCounts(reviews) }} />
            </div>

            {/* Review form */}
            {(canReview || myReview || editingReview) && (
              <div id="review-form" className="mt-6 rounded-xl border border-ink/8 bg-white p-5 shadow-soft">
                <h3 className="text-sm font-semibold">
                  {editingReview ? "Edit your review" : myReview ? "You reviewed this event" : "Share your experience"}
                </h3>
                {myReview && !editingReview ? (
                  <div className="mt-3 space-y-3">
                    <ReviewItem review={myReview} onEdit={() => setEditingReview(myReview)} onDelete={() => deleteReview(myReview._id)} />
                  </div>
                ) : (
                  <ReviewForm
                    initialRating={editingReview?.rating || 0}
                    initialComment={editingReview?.comment || ""}
                    busy={reviewBusy}
                    submitLabel={editingReview ? "Save changes" : "Post review"}
                    onSubmit={async (rating, comment) => {
                      if (editingReview) await updateReview(editingReview._id, rating, comment);
                      else await submitReview(rating, comment);
                    }}
                  />
                )}
              </div>
            )}

            {/* Review list */}
            <div className="mt-6 space-y-4">
              {reviews.length === 0 ? (
                <EmptyState
                  icon={Star}
                  title="No reviews yet"
                  description="Attendees who booked this event can share their experience."
                  className="border-ink/10 bg-transparent"
                />
              ) : (
                reviews.map((review) => <ReviewItem key={review._id} review={review} />)
              )}
            </div>
          </section>
        </div>

        {/* Booking card */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-ink/8 bg-white p-6 shadow-soft">
            <div className="flex items-baseline justify-between">
              <p className={`text-2xl font-semibold ${event.price === 0 ? "text-emerald-600" : ""}`}>
                {formatMoney(event.price)}
              </p>
              {event.price > 0 && <p className="text-xs text-ink-faint">per ticket</p>}
            </div>

            <div className="mt-5 space-y-3 border-t border-dashed border-ink/15 pt-5 text-sm">
              <InfoRow icon={Users} label="Capacity" value={`${event.bookingsCount} / ${event.capacity} booked`} />
              <InfoRow icon={CalendarDays} label="Date" value={formatDateFull(event.date)} />
              {event.time && <InfoRow icon={Clock} label="Starts at" value={event.time} />}
              <InfoRow icon={MapPin} label="Venue" value={`${event.venue}, ${event.city}`} />
            </div>

            <Button
              className="mt-6"
              size="lg"
              fullWidth
              disabled={soldOut || finished || event.status !== "published"}
              onClick={() => setBookingOpen(true)}
            >
              <Ticket size={17} aria-hidden />
              {finished ? "Event finished" : soldOut ? "Sold out" : event.status !== "published" ? "Unavailable" : "Book tickets"}
            </Button>

            {myBooking && (
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-emerald-700">
                <ShieldCheck size={14} aria-hidden />
                You have {myBooking.quantity} ticket{myBooking.quantity > 1 && "s"} — manage it from your dashboard.
              </p>
            )}

            {!isAuthenticated && (
              <p className="mt-4 text-center text-xs text-ink-faint">
                Already have an account?{" "}
                <Link to="/login" className="font-medium text-flame hover:underline">
                  Sign in
                </Link>{" "}
                to book.
              </p>
            )}
          </div>

          {/* Organizer */}
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-ink/8 bg-white px-5 py-4 shadow-soft">
            <Avatar name={event.organizer?.name} photoURL={event.organizer?.photoURL} size={38} />
            <div className="min-w-0">
              <p className="text-xs text-ink-faint">Organized by</p>
              <p className="truncate text-sm font-medium">{event.organizer?.name}</p>
            </div>
          </div>
        </aside>
      </div>

      {/* Similar events */}
      {similar.length > 0 && (
        <section className="border-t border-ink/8 bg-white/50">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <h2 className="font-display text-xl font-semibold">More like this</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((e, i) => (
                <EventCard key={e._id} event={e} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Booking modal */}
      <Modal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        title="Book your tickets"
        footer={
          <>
            <Button variant="outline" onClick={() => setBookingOpen(false)} disabled={bookingBusy}>
              Cancel
            </Button>
            <Button onClick={handleBooking} loading={bookingBusy}>
              <Ticket size={16} aria-hidden /> Confirm booking
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-paper-deep">
              {event.imageUrl ? (
                <img src={event.imageUrl} alt="" className="size-full object-cover" />
              ) : (
                <Ticket size={18} className="text-ink-faint" />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-[15px] font-semibold">{event.title}</p>
              <p className="text-xs text-ink-faint">
                {formatDateFull(event.date)}
                {event.time ? ` · ${event.time}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-ink/10 bg-paper/50 px-4 py-3">
            <span className="text-sm font-medium">Number of tickets</span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQty((v) => Math.max(1, v - 1))}
                className="flex size-8 items-center justify-center rounded-lg border border-ink/15 bg-white transition-colors hover:border-ink/35 disabled:opacity-40"
                disabled={qty <= 1}
                aria-label="Fewer tickets"
              >
                <Minus size={14} />
              </button>
              <span className="w-6 text-center text-sm font-semibold tabular-nums">{qty}</span>
              <button
                onClick={() => setQty((v) => Math.min(10, v + 1))}
                className="flex size-8 items-center justify-center rounded-lg border border-ink/15 bg-white transition-colors hover:border-ink/35"
                aria-label="More tickets"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-dashed border-ink/15 pt-4">
            <span className="text-sm text-ink-soft">Total</span>
            <span className="font-display text-xl font-semibold">
              {event.price === 0 ? "Free" : formatMoney(event.price * qty)}
            </span>
          </div>
        </div>
      </Modal>

      {/* Similar events fetch */}
      <SimilarEvents id={id} category={event.category} onLoad={setSimilar} />
    </div>
  );
}

function SimilarEvents({ id, category, onLoad }) {
  useEffect(() => {
    if (!category) return undefined;
    let active = true;
    eventService
      .list({ category, limit: 3, page: 1 })
      .then((res) => {
        if (active) onLoad(res.data.filter((e) => e._id !== id));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, category]);
  return null;
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="flex items-center gap-2 text-ink-faint">
        <Icon size={14} aria-hidden /> {label}
      </span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

function buildCounts(reviews) {
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach((r) => {
    counts[r.rating] = (counts[r.rating] || 0) + 1;
  });
  return counts;
}

function ReviewForm({ initialRating = 0, initialComment = "", busy, submitLabel, onSubmit }) {
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState(initialComment);

  useEffect(() => {
    setRating(initialRating);
    setComment(initialComment);
  }, [initialRating, initialComment]);

  const valid = rating >= 1 && comment.trim().length >= 10;

  return (
    <form
      className="mt-4 space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSubmit(rating, comment.trim());
      }}
    >
      <RatingPicker value={rating} onChange={setRating} />
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={4}
        maxLength={800}
        placeholder="What stood out? The crowd, the sound, the food, the vibes…"
        className="w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm focus:border-flame focus:outline-none focus:ring-2 focus:ring-flame/25"
      />
      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-faint">
          {comment.trim().length < 10
            ? "Review must be at least 10 characters."
            : `${800 - comment.length} characters left`}
        </p>
        <Button size="sm" type="submit" disabled={!valid} loading={busy}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

function ReviewItem({ review, onEdit, onDelete }) {
  return (
    <div className="rounded-xl border border-ink/8 bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={review.user?.name} photoURL={review.user?.photoURL} size={34} />
          <div>
            <p className="text-sm font-medium">{review.user?.name}</p>
            <p className="text-xs text-ink-faint">{formatRelative(review.createdAt)}</p>
          </div>
        </div>
        <Stars value={review.rating} />
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">{review.comment}</p>
      {(onEdit || onDelete) && (
        <div className="mt-3 flex gap-3 border-t border-ink/8 pt-3">
          {onEdit && (
            <button onClick={onEdit} className="text-xs font-medium text-ink-soft transition-colors hover:text-ink">
              Edit
            </button>
          )}
          {onDelete && (
            <button onClick={onDelete} className="text-xs font-medium text-red-600 transition-colors hover:text-red-700">
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function EventDetailSkeleton() {
  return (
    <div>
      <div className="h-[380px] w-full bg-ink-dark/90">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-6 h-10 w-3/5" />
          <Skeleton className="mt-3 h-10 w-2/5" />
          <Skeleton className="mt-5 h-4 w-2/3" />
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
        <div className="space-y-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <RowSkeleton count={3} />
        </div>
        <div>
          <Skeleton className="h-[360px] w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
