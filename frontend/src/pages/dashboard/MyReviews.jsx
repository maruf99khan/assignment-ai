import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Star, Pencil, Trash2, ArrowRight } from "lucide-react";
import { reviewService } from "../../services";
import { useFetch } from "../../hooks/useFetch";
import { getApiError } from "../../services/api";
import { RowSkeleton } from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { Stars, RatingPicker } from "../../components/ui/Stars";
import Button from "../../components/ui/Button";
import { formatDate, formatRelative } from "../../utils/format";

export default function MyReviews() {
  const { data: reviews, loading, error, refetch } = useFetch(() => reviewService.mine(), []);
  const [editing, setEditing] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const startEdit = (review) => {
    setEditing(review);
    setRating(review.rating);
    setComment(review.comment);
  };

  const save = async () => {
    if (!editing) return;
    setBusy(true);
    try {
      await reviewService.update(editing._id, { rating, comment: comment.trim() });
      toast.success("Review updated");
      setEditing(null);
      refetch();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    setDeleting(id);
    try {
      await reviewService.remove(id);
      toast.success("Review deleted");
      refetch();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return <RowSkeleton count={3} />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">My reviews</h1>
        <p className="mt-1 text-sm text-ink-soft">
          {reviews.length ? `You've written ${reviews.length} review${reviews.length === 1 ? "" : "s"} so far.` : "Reviews you leave will show up here."}
        </p>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews yet"
          description="Attend an event, then come back and tell everyone how it went — it only takes a minute."
          action={
            <Link
              to="/events"
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink/85"
            >
              Find an event <ArrowRight size={15} aria-hidden />
            </Link>
          }
        />
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review._id} className="rounded-xl border border-ink/8 bg-white p-5 shadow-soft">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center overflow-hidden rounded-lg bg-paper-deep">
                    {review.event?.imageUrl ? (
                      <img src={review.event.imageUrl} alt="" className="size-full object-cover" />
                    ) : (
                      <Star size={16} className="text-ink-faint" />
                    )}
                  </span>
                  <div>
                    <Link
                      to={`/events/${review.event?._id}`}
                      className="font-display text-[15px] font-semibold transition-colors hover:text-flame"
                    >
                      {review.event?.title || "Event removed"}
                    </Link>
                    <p className="text-xs text-ink-faint">
                      {review.event ? formatDate(review.event.date, { year: undefined }) : "—"} · reviewed {formatRelative(review.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Stars value={review.rating} />
                  <button
                    onClick={() => startEdit(review)}
                    className="rounded-lg p-1.5 text-ink-faint transition-colors hover:bg-paper-dark hover:text-ink"
                    aria-label="Edit review"
                  >
                    <Pencil size={15} />
                  </button>
                  <ConfirmDialog
                    trigger={({ open }) => (
                      <button
                        onClick={open}
                        className="rounded-lg p-1.5 text-ink-faint transition-colors hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete review"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                    title="Delete this review?"
                    description="This removes your rating and comment from the event permanently."
                    confirmLabel="Delete"
                    busy={deleting === review._id}
                    onConfirm={() => remove(review._id)}
                  />
                </div>
              </div>

              {editing?._id === review._id ? (
                <form
                  className="mt-4 space-y-3 rounded-lg bg-paper/60 p-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    save();
                  }}
                >
                  <RatingPicker value={rating} onChange={setRating} />
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={3}
                    maxLength={800}
                    className="w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm focus:border-flame focus:outline-none focus:ring-2 focus:ring-flame/25"
                  />
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => setEditing(null)} disabled={busy}>
                      Cancel
                    </Button>
                    <Button size="sm" type="submit" loading={busy} disabled={rating < 1 || comment.trim().length < 10}>
                      Save changes
                    </Button>
                  </div>
                </form>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">“{review.comment}”</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
