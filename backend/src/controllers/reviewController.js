import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import Review from "../models/Review.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { ok, noContent } from "../utils/apiResponse.js";

/** GET /api/events/:eventId/reviews — public: reviews for an event. */
export const getEventReviews = asyncHandler(async (req, res) => {
  const event = await Event.exists({ _id: req.params.eventId });
  if (!event) throw new AppError(404, "Event not found");

  const reviews = await Review.find({ event: req.params.eventId })
    .sort({ createdAt: -1 })
    .populate("user", "name photoURL")
    .lean();

  ok(res, reviews);
});

/**
 * POST /api/events/:eventId/reviews — user: rate + review an event.
 * Only users with a confirmed booking may review (keeps feedback genuine),
 * and only one review per user per event.
 */
export const createReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;

  const event = await Event.findById(req.params.eventId);
  if (!event || event.status !== "published") throw new AppError(404, "Event not found");

  const booked = await Booking.exists({
    event: event._id,
    user: req.user._id,
    status: "confirmed",
  });
  if (!booked) {
    throw new AppError(403, "Only attendees with a confirmed booking can review this event");
  }

  const existing = await Review.findOne({ event: event._id, user: req.user._id });
  if (existing) throw new AppError(409, "You already reviewed this event");

  const review = await Review.create({
    event: event._id,
    user: req.user._id,
    rating: Number(rating),
    comment: String(comment).trim(),
  });

  await review.populate("user", "name photoURL");
  ok(res, review, 201);
});

/** PATCH /api/reviews/:id — user: edit own review. */
export const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError(404, "Review not found");
  if (!review.user.equals(req.user._id)) throw new AppError(403, "You can only edit your own reviews");

  if (req.body.rating !== undefined) {
    const rating = Number(req.body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new AppError(422, "Rating must be a whole number between 1 and 5");
    }
    review.rating = rating;
  }
  if (req.body.comment !== undefined) {
    const comment = String(req.body.comment).trim();
    if (comment.length < 10) throw new AppError(422, "Review must be at least 10 characters");
    review.comment = comment;
  }

  await review.save();
  await review.populate("user", "name photoURL");
  ok(res, review);
});

/** DELETE /api/reviews/:id — user (own) or admin (any). */
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError(404, "Review not found");

  const isOwner = review.user.equals(req.user._id);
  if (!isOwner && req.user.role !== "admin") {
    throw new AppError(403, "You can only delete your own reviews");
  }

  await review.deleteOne();
  noContent(res);
});

/** GET /api/reviews/latest — public: newest reviews (home page strip). */
export const getLatestReviews = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 6, 1), 12);
  const reviews = await Review.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("user", "name photoURL")
    .populate("event", "title category city _id")
    .lean();
  ok(res, reviews);
});

/** GET /api/reviews/me — user: own reviews (for the dashboard). */
export const getMyReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate("event", "title category city date imageUrl")
    .lean();
  ok(res, reviews);
});

export default { getEventReviews, createReview, updateReview, deleteReview, getMyReviews, getLatestReviews };
