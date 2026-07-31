import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { ok, noContent } from "../utils/apiResponse.js";
import { getPagination, buildPaginationMeta } from "../utils/pagination.js";

/**
 * POST /api/bookings — user: book tickets for an event.
 * Enforces: published event, not finished, capacity available,
 * one active booking per user per event.
 */
export const createBooking = asyncHandler(async (req, res) => {
  const { eventId, quantity } = req.body;
  const qty = Number(quantity);

  if (!eventId) throw new AppError(422, "eventId is required");
  if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
    throw new AppError(422, "Quantity must be a whole number between 1 and 10");
  }

  const event = await Event.findById(eventId);
  if (!event || event.status !== "published") throw new AppError(404, "Event not found");
  if (event.date.getTime() <= Date.now()) {
    throw new AppError(400, "This event has already taken place");
  }

  const existing = await Booking.findOne({ event: event._id, user: req.user._id, status: "confirmed" });
  if (existing) {
    throw new AppError(409, "You already have an active booking for this event");
  }

  const sold = await Booking.aggregate([
    { $match: { event: event._id, status: "confirmed" } },
    { $group: { _id: null, count: { $sum: "$quantity" } } },
  ]);
  const soldCount = sold[0]?.count || 0;
  if (soldCount + qty > event.capacity) {
    throw new AppError(409, `Only ${event.capacity - soldCount} ticket(s) left for this event`);
  }

  const booking = await Booking.create({
    event: event._id,
    user: req.user._id,
    quantity: qty,
    totalPrice: qty * event.price,
  });

  ok(res, booking, 201);
});

/** GET /api/bookings/me — user: own bookings, newest first. */
export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate("event", "title category city date time venue price imageUrl status")
    .lean();

  ok(res, bookings);
});

/** PATCH /api/bookings/:id/cancel — user: cancel own confirmed booking. */
export const cancelMyBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new AppError(404, "Booking not found");
  if (!booking.user.equals(req.user._id)) {
    throw new AppError(403, "You can only cancel your own bookings");
  }
  if (booking.status !== "confirmed") {
    throw new AppError(400, "This booking is already cancelled");
  }

  booking.status = "cancelled";
  await booking.save();
  ok(res, booking);
});

/**
 * GET /api/bookings — admin: all bookings with filters.
 *   ?status= confirmed|cancelled   ?search= event title   ?page=
 */
export const getAllBookings = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.status === "confirmed" || req.query.status === "cancelled") {
    filter.status = req.query.status;
  }
  if (req.query.search) {
    const events = await Event.find({
      title: new RegExp(req.query.search.trim(), "i"),
    }).select("_id");
    filter.event = { $in: events.map((e) => e._id) };
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("event", "title date city category price")
      .populate("user", "name email photoURL"),
    Booking.countDocuments(filter),
  ]);

  ok(res, bookings, 200, buildPaginationMeta({ page, limit, total }));
});

/** PATCH /api/bookings/:id/status — admin: confirm / cancel any booking. */
export const setBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!["confirmed", "cancelled"].includes(status)) {
    throw new AppError(422, "Status must be 'confirmed' or 'cancelled'");
  }

  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new AppError(404, "Booking not found");

  booking.status = status;
  await booking.save();
  ok(res, booking);
});

/** DELETE /api/bookings/:id — admin: remove a booking record entirely. */
export const deleteBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new AppError(404, "Booking not found");
  await booking.deleteOne();
  noContent(res);
});

export default { createBooking, getMyBookings, cancelMyBooking, getAllBookings, setBookingStatus, deleteBooking };
