import Event, { EVENT_CATEGORIES } from "../models/Event.js";
import Booking from "../models/Booking.js";
import Review from "../models/Review.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { ok, noContent } from "../utils/apiResponse.js";
import { getPagination, buildPaginationMeta } from "../utils/pagination.js";

const parseDate = (value) => (value && !Number.isNaN(Date.parse(value)) ? new Date(value) : null);

/**
 * GET /api/events
 * Public catalogue with search + filters:
 *   ?q=            title/description/venue/city text search
 *   ?category=     single category
 *   ?city=         venue city
 *   ?dateFrom=     YYYY-MM-DD (inclusive)
 *   ?dateTo=       YYYY-MM-DD (inclusive)
 *   ?priceMax=     free ticket cap
 *   ?includePast=  1 -> also show events already finished (admin browsing)
 */
export const getEvents = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  // Admins see every status by default; public visitors only see published.
  if (req.user?.role === "admin" && req.query.status) {
    filter.status = req.query.status;
  } else if (req.user?.role !== "admin") {
    filter.status = "published";
  }

  if (req.query.q && req.query.q.trim()) {
    const re = new RegExp(req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: re }, { venue: re }, { city: re }, { description: re }];
  }

  if (req.query.category) filter.category = req.query.category;
  if (req.query.city) filter.city = req.query.city;

  const dateFrom = parseDate(req.query.dateFrom);
  if (dateFrom) filter.date = { $gte: dateFrom };

  const dateTo = parseDate(req.query.dateTo);
  if (dateTo) filter.date = { ...(filter.date || {}), $lte: new Date(dateTo.getTime() + 86400000) };

  if (req.query.priceMax) {
    filter.price = { $lte: Number(req.query.priceMax) };
  }

  // Past events stay visible only to admins (via ?includePast=1).
  const includePast =
    req.user?.role === "admin" && (req.query.includePast === "1" || req.query.includePast === "true");
  if (!includePast) {
    // Keep the stricter of the user's ?dateFrom and "now" so one filter
    // never silently discards the other.
    const floor = new Date();
    const existing = filter.date?.$gte;
    filter.date = {
      ...(filter.date || {}),
      $gte: existing && existing > floor ? existing : floor,
    };
  }

  const [events, total] = await Promise.all([
    Event.find(filter)
      .sort({ date: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Event.countDocuments(filter),
  ]);

  const ids = events.map((e) => e._id);
  const [bookingCounts, ratingStats] = await Promise.all([
    Booking.aggregate([
      { $match: { event: { $in: ids }, status: "confirmed" } },
      { $group: { _id: "$event", count: { $sum: "$quantity" } } },
    ]),
    Review.aggregate([
      { $match: { event: { $in: ids } } },
      { $group: { _id: "$event", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]),
  ]);

  const counts = new Map(bookingCounts.map((b) => [String(b._id), b.count]));
  const ratings = new Map(ratingStats.map((r) => [String(r._id), r]));

  const data = events.map((e) => ({
    ...e,
    bookingsCount: counts.get(String(e._id)) || 0,
    rating: ratings.get(String(e._id))
      ? { average: Math.round(ratings.get(String(e._id)).avg * 10) / 10, count: ratings.get(String(e._id)).count }
      : { average: 0, count: 0 },
  }));

  ok(res, data, 200, buildPaginationMeta({ page, limit, total }));
});

/** GET /api/events/:id — full detail incl. organizer + rating summary. */
export const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id).populate("organizer", "name photoURL").lean();
  if (!event) throw new AppError(404, "Event not found");
  if (event.status !== "published" && req.user?.role !== "admin") {
    throw new AppError(404, "Event not found");
  }

  const [booked, ratingStats] = await Promise.all([
    Booking.aggregate([
      { $match: { event: event._id, status: "confirmed" } },
      { $group: { _id: null, count: { $sum: "$quantity" } } },
    ]),
    Review.aggregate([
      { $match: { event: event._id } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]),
  ]);

  ok(res, {
    ...event,
    bookingsCount: booked[0]?.count || 0,
    rating: ratingStats[0]
      ? { average: Math.round(ratingStats[0].avg * 10) / 10, count: ratingStats[0].count }
      : { average: 0, count: 0 },
  });
});

const EVENT_RULES = {
  title: "required|string,maxlen:120",
  description: "required|string,maxlen:5000",
  category: "required|string",
  venue: "required|string,maxlen:120",
  city: "required|string,maxlen:80",
  date: "required|date",
  price: "required|number,min:0",
  capacity: "required|integer,min:1",
  status: "optional|string",
};

/** POST /api/events — admin: create. */
export const createEvent = asyncHandler(async (req, res) => {
  if (!EVENT_CATEGORIES.includes(req.body.category)) {
    throw new AppError(422, "Invalid category");
  }
  if (req.body.status && !["published", "draft", "cancelled"].includes(req.body.status)) {
    throw new AppError(422, "Invalid status");
  }

  const event = await Event.create({
    ...req.body,
    time: req.body.time || "",
    imageUrl: req.body.imageUrl || "",
    highlights: Array.isArray(req.body.highlights) ? req.body.highlights.slice(0, 8) : [],
    organizer: req.user._id,
  });

  ok(res, event, 201);
});

/** PATCH /api/events/:id — admin: update. */
export const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new AppError(404, "Event not found");

  const allowed = [
    "title", "description", "category", "venue", "city", "date", "time",
    "imageUrl", "price", "capacity", "status", "highlights",
  ];

  for (const key of allowed) {
    if (req.body[key] !== undefined) event[key] = req.body[key];
  }
  if (event.category && !EVENT_CATEGORIES.includes(event.category)) {
    throw new AppError(422, "Invalid category");
  }

  await event.save();
  ok(res, event);
});

/** DELETE /api/events/:id — admin: remove event + cascading bookings/reviews. */
export const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new AppError(404, "Event not found");

  await Booking.deleteMany({ event: event._id });
  await Review.deleteMany({ event: event._id });
  await event.deleteOne();
  noContent(res);
});

/** GET /api/events/meta/categories — static category list. */
export const getCategories = (_req, res) => ok(res, EVENT_CATEGORIES);

/** GET /api/events/meta/cities — cities that actually have events. */
export const getCities = asyncHandler(async (_req, res) => {
  const cities = await Event.distinct("city", { status: "published" });
  ok(res, cities.sort());
});

export default { getEvents, getEventById, createEvent, updateEvent, deleteEvent, getCategories, getCities };
