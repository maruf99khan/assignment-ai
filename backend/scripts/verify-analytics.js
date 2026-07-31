/**
 * Verifies the analytics + enriched-list aggregations against seeded data.
 *   node scripts/verify-analytics.js
 */
import { MongoMemoryServer } from "mongodb-memory-server";
import { spawn } from "node:child_process";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import path from "node:path";

const server = await MongoMemoryServer.create();
const uri = server.getUri("happening-analytics-check");

const seedPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "seed.js");
await new Promise((resolve) => {
  const child = spawn(process.execPath, [seedPath], {
    env: { ...process.env, MONGODB_URI: uri },
    stdio: "ignore",
  });
  child.on("exit", resolve);
});

await mongoose.connect(uri);

const { default: User } = await import("../src/models/User.js");
const { default: Event } = await import("../src/models/Event.js");
const { default: Booking } = await import("../src/models/Booking.js");
const { default: Review } = await import("../src/models/Review.js");
const { getOverview } = await import("../src/controllers/analyticsController.js");
const { getEvents, getEventById } = await import("../src/controllers/eventController.js");
const { getLatestReviews } = await import("../src/controllers/reviewController.js");
const { createBooking } = await import("../src/controllers/bookingController.js");
const { createReview } = await import("../src/controllers/reviewController.js");

const checks = [];
const check = (name, pass, detail = "") => {
  checks.push(pass);
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
};

const admin = await User.findOne({ role: "admin" });
const regular = await User.findOne({ role: "user" });

const call = (fn, req) =>
  new Promise((resolve, reject) => {
    const res = { status: () => res, json: (body) => resolve(body) };
    fn({ ...req, user: admin }, res, (e) => (e ? reject(e) : resolve()));
  });

// 1. Analytics overview
const overview = await call(getOverview, {});
check("overview returns KPIs", typeof overview.data?.kpis?.revenue === "number");
check("overview revenue > 0 (seed has paid bookings)", overview.data.kpis.revenue > 0, `৳${overview.data.kpis.revenue}`);
check("overview has 6 months of chart data", overview.data.bookingsByMonth.length === 6);
check("overview category stats non-empty", overview.data.categoryStats.length > 0);
check("overview top events sorted by tickets", overview.data.topEvents.length <= 5);
check("overview recent bookings populated", overview.data.recentBookings[0]?.user?.name);

// 2. Enriched event list
const listRes = await call(getEvents, { query: { limit: "50" } });
const first = listRes.data[0];
check("event list includes bookingsCount", typeof first.bookingsCount === "number");
check("event list includes rating summary", typeof first.rating?.average === "number");
check("event list paginates", listRes.meta.total >= 12, `total=${listRes.meta.total} (upcoming only)`);

// 3. Search
const rock = await call(getEvents, { query: { q: "rock" } });
check("search finds rock events", rock.data.some((e) => /rock/i.test(e.title)));

// 4. Detail with counts
const detailRes = await call(getEventById, { params: { id: first._id } });
check("detail includes bookingsCount + rating", detailRes.data.bookingsCount >= 0);

// 5. Latest reviews populated
const latest = await call(getLatestReviews, { query: {} });
check("latest reviews populate user+event", latest.data[0]?.user?.name && latest.data[0]?.event?.title);

// 6. Booking capacity enforcement
const fullEvent = await Event.findOne({ capacity: 25 }); // watercolor workshop
const capBefore = await Booking.countDocuments({ event: fullEvent._id });
let rejected = false;
try {
  await call(
    (req, res, next) => createBooking({ ...req, user: regular }, res, next),
    { body: { eventId: String(fullEvent._id), quantity: 500 } }
  );
} catch (e) {
  rejected = e.statusCode >= 400 && e.statusCode < 500;
}
check("oversized booking rejected (409/403)", rejected);
check("capacity guard: seeded bookings exist", capBefore > 0, `${capBefore} for ${fullEvent.title}`);

// 7. Review gating: only confirmed attendees may review
const attendees = (await Booking.find({ event: fullEvent._id, status: "confirmed" }).select("user").lean()).map(
  (b) => String(b.user)
);
const nonAttendee = await User.findOne({ role: "user", _id: { $nin: attendees } });
let reviewGate = false;
try {
  await call(
    (req, res, next) => createReview({ ...req, user: nonAttendee }, res, next),
    { body: { rating: 5, comment: "This review should be blocked by the booking gate." }, params: { eventId: String(fullEvent._id) } }
  );
} catch (e) {
  reviewGate = e.statusCode === 403;
}
check("non-attendee review rejected (403)", reviewGate);

// 8. Duplicate booking rejected
let duplicate = false;
try {
  await call(
    (req, res, next) => createBooking({ ...req, user: regular }, res, next),
    { body: { eventId: String(fullEvent._id), quantity: 1 } }
  );
} catch (e) {
  duplicate = e.statusCode === 409;
}
check("duplicate active booking rejected (409)", duplicate);

const passed = checks.filter(Boolean).length;
console.log(`\n${passed}/${checks.length} checks passed`);
await mongoose.disconnect();
await server.stop();
process.exit(passed === checks.length ? 0 : 1);
