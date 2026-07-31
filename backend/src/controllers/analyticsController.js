import Event from "../models/Event.js";
import User from "../models/User.js";
import Booking from "../models/Booking.js";
import Review from "../models/Review.js";
import asyncHandler from "../utils/asyncHandler.js";
import { ok } from "../utils/apiResponse.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * GET /api/analytics/overview — admin only.
 * KPI cards + the data behind the dashboard charts.
 */
export const getOverview = asyncHandler(async (_req, res) => {
  const [totalEvents, totalUsers, bookings, reviews, categoryStats, monthly, topEvents, recent] =
    await Promise.all([
      Event.countDocuments(),
      User.countDocuments(),
      Booking.find().select("quantity totalPrice status createdAt event").lean(),
      Review.find().select("rating").lean(),
      Event.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      Booking.aggregate([
        { $match: { status: "confirmed" } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
            count: { $sum: 1 },
            revenue: { $sum: "$totalPrice" },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Booking.aggregate([
        { $match: { status: "confirmed" } },
        { $group: { _id: "$event", tickets: { $sum: "$quantity" }, revenue: { $sum: "$totalPrice" } } },
        { $sort: { tickets: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "events",
            localField: "_id",
            foreignField: "_id",
            as: "event",
          },
        },
        { $unwind: "$event" },
        {
          $project: {
            title: "$event.title",
            category: "$event.category",
            tickets: 1,
            revenue: 1,
          },
        },
      ]),
      Booking.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .populate("event", "title city date")
        .populate("user", "name email")
        .select("quantity totalPrice status createdAt")
        .lean(),
    ]);

  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const revenue = confirmed.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
  const tickets = confirmed.reduce((sum, b) => sum + (b.quantity || 0), 0);
  const avgRating = reviews.length
    ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10
    : 0;

  const last6 = [];
  const now = new Date();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    last6.push({ key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, label: MONTHS[d.getMonth()] });
  }
  const byKey = new Map(monthly.map((m) => [m._id, m]));
  const bookingsByMonth = last6.map(({ key, label }) => ({
    label,
    bookings: byKey.get(key)?.count || 0,
    revenue: byKey.get(key)?.revenue || 0,
  }));

  ok(res, {
    kpis: {
      totalEvents,
      totalUsers,
      totalBookings: bookings.length,
      confirmedBookings: confirmed.length,
      ticketsSold: tickets,
      revenue: Math.round(revenue * 100) / 100,
      avgRating,
      totalReviews: reviews.length,
    },
    categoryStats,
    bookingsByMonth,
    topEvents,
    recentBookings: recent,
  });
});

export default { getOverview };
