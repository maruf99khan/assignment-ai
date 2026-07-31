/**
 * Deep QA suite — validation, guards, pagination, business-rule boundaries
 * and HTTP-level behaviour against a freshly seeded in-memory database.
 *
 *   node scripts/qa-edge.js
 *
 * Sections:
 *   A. Unit: validator + pagination + admin guard
 *   B. Controller: bookings, reviews, events, users, messages
 *   C. HTTP (real app): 404s, malformed JSON, contact rate limiting
 */
import { MongoMemoryServer } from "mongodb-memory-server";
import { spawn } from "node:child_process";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const server = await MongoMemoryServer.create();
const uri = server.getUri("happening-qa");

await new Promise((resolve) => {
  const child = spawn(process.execPath, [path.join(root, "scripts", "seed.js")], {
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
const { default: Message } = await import("../src/models/Message.js");
const { validate } = await import("../src/middleware/validate.js");
const { adminOnly } = await import("../src/middleware/admin.js");
const { getPagination } = await import("../src/utils/pagination.js");
const { createBooking, cancelMyBooking, getAllBookings, setBookingStatus, deleteBooking } = await import(
  "../src/controllers/bookingController.js"
);
const { createReview, updateReview, deleteReview, getEventReviews, getLatestReviews } = await import(
  "../src/controllers/reviewController.js"
);
const { getEvents, getEventById, createEvent } = await import("../src/controllers/eventController.js");
const { updateMe, updateUserRole, setUserStatus, deleteUser } = await import("../src/controllers/userController.js");
const { createMessage, setMessageRead } = await import("../src/controllers/contactController.js");

const checks = [];
const check = (name, pass, detail = "") => {
  checks.push(pass);
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
};

const admin = await User.findOne({ role: "admin" });
const regular = await User.findOne({ role: "user" });
const regular2 = await User.findOne({ role: "user", _id: { $ne: regular._id } });

// Mock Response that behaves like Express (json / end).
const mockRes = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
  end() {
    return this;
  },
});

/** Call a controller with a mock res; resolves with {status, body} or rejects with the AppError. */
const call = (fn, req, user = regular) =>
  new Promise((resolve, reject) => {
    const res = mockRes();
    let settled = false;
    const done = (err) => {
      if (settled) return;
      settled = true;
      if (err) reject(err);
      else resolve({ status: res.statusCode, body: res.body });
    };
    // Controllers complete via res.json()/res.end() on success, next(err) on failure.
    const responder = {
      ...res,
      status(code) {
        res.statusCode = code;
        return responder;
      },
      json(body) {
        res.body = body;
        done();
        return responder;
      },
      end() {
        done();
        return responder;
      },
    };
    fn({ ...req, user }, responder, done);
  });

// Mongoose errors don't carry statusCode — the HTTP errorHandler maps them
// (ValidationError → 422, CastError → 400), so accept those pairs here too.
const rejectsWith = async (promise, status) => {
  try {
    await promise;
    return { pass: false, detail: "no error thrown" };
  } catch (err) {
    const mapped =
      (status === 422 && err.name === "ValidationError") || (status === 400 && err.name === "CastError");
    return { pass: err.statusCode === status || mapped, detail: `${err.name}: ${err.message}` };
  }
};

/* ------------------------------------------------------------------ */
/* Section A — unit-level                                             */
/* ------------------------------------------------------------------ */
{
  const p1 = getPagination({ page: "0", limit: "2" });
  check("pagination clamps page below 1", p1.page === 1 && p1.skip === 0, `page=${p1.page}`);

  const p2 = getPagination({ page: "3", limit: "0" });
  check("pagination treats limit=0 as missing (default 9)", p2.limit === 9, `limit=${p2.limit}`);

  const p3 = getPagination({ page: "2", limit: "999" });
  check("pagination caps limit at 50", p3.limit === 50, `limit=${p3.limit}`);

  const p4 = getPagination({ page: "abc", limit: "xyz" });
  check("pagination falls back on garbage", p4.page === 1 && p4.limit === 9);

  const v1 = validate({ title: "required|string,maxlen:5" });
  let v1Err = null;
  await new Promise((r) => v1({ body: {} }, {}, (e) => ((v1Err = e), r())));
  check("validator flags missing required", v1Err?.statusCode === 422 && v1Err.details?.title, v1Err?.details?.title);

  const v2 = validate({ rating: "required|integer|between:1,5" });
  let v2Err = null;
  await new Promise((r) => v2({ body: { rating: 2.5 } }, {}, (e) => ((v2Err = e), r())));
  check("validator rejects non-integer", v2Err?.statusCode === 422, v2Err?.details?.rating);

  const v3 = validate({ isActive: "required|boolean" });
  let v3Err = null;
  await new Promise((r) => v3({ body: { isActive: false } }, {}, (e) => ((v3Err = e), r())));
  check("validator accepts boolean false", v3Err == null);

  const v4 = validate({ note: "optional|string" });
  let v4Err = null;
  await new Promise((r) => v4({ body: {} }, {}, (e) => ((v4Err = e), r())));
  check("validator skips optional missing", v4Err == null);

  let guardErr = null;
  await new Promise((r) => adminOnly({ user: regular }, {}, (e) => ((guardErr = e), r())));
  check("adminOnly blocks regular user (403)", guardErr?.statusCode === 403, guardErr?.message);

  let guardOk = true;
  await new Promise((r) => adminOnly({ user: admin }, {}, (e) => ((guardOk = !e), r())));
  check("adminOnly passes admins", guardOk);
}

/* ------------------------------------------------------------------ */
/* Section B — controller-level                                       */
/* ------------------------------------------------------------------ */

// --- Booking boundaries ---
for (const [qty, label] of [[0, "zero"], [11, "eleven"], [2.5, "decimal"], ["abc", "non-numeric"]]) {
  const { pass, detail } = await rejectsWith(call(createBooking, { body: { eventId: "x", quantity: qty } }), 422);
  check(`booking rejects quantity ${label} (422)`, pass, detail);
}

{
  const past = await Event.findOne({ date: { $lt: new Date() } });
  const { pass, detail } = await rejectsWith(call(createBooking, { body: { eventId: String(past._id), quantity: 1 } }), 400);
  check("booking rejected for past event (400)", pass, detail);
}

{
  const draft = await Event.create({
    title: "QA Draft Event",
    description: "Should never be bookable by the public.",
    category: "Workshop",
    venue: "QA HQ",
    city: "Chattogram",
    date: new Date(Date.now() + 30 * 86400000),
    price: 0,
    capacity: 10,
    organizer: admin._id,
    status: "draft",
  });
  const { pass, detail } = await rejectsWith(call(createBooking, { body: { eventId: String(draft._id), quantity: 1 } }), 404);
  check("booking rejected for draft event (404)", pass, detail);
}

{
  // Purpose-built event with capacity 10 and zero bookings — deterministic
  // boundary test for the capacity check.
  const event = await Event.create({
    title: "QA Capacity Edge",
    description: "Built by the QA suite to test exact-capacity booking.",
    category: "Workshop",
    venue: "QA HQ",
    city: "Chattogram",
    date: new Date(Date.now() + 14 * 86400000),
    price: 100,
    capacity: 10,
    organizer: admin._id,
  });

  const buyer = await User.findOne({ role: "user" });
  const exact = await call(createBooking, { body: { eventId: String(event._id), quantity: 10 } }, buyer);
  check("booking fills exact remaining seats (201)", exact.status === 201, "10/10 seats → ok");

  const { pass, detail } = await rejectsWith(
    call(createBooking, { body: { eventId: String(event._id), quantity: 1 } }, regular2),
    409
  );
  check("capacity 409 once sold out", pass, detail);

  await Event.deleteOne({ _id: event._id });
}

{
  const mine = await Booking.findOne({ user: regular._id, status: "confirmed" });
  const cancelled = await call(cancelMyBooking, { params: { id: String(mine._id) } }, regular);
  check("cancel own booking (200, status=cancelled)", cancelled.status === 200 && cancelled.body.data.status === "cancelled");

  const again = await rejectsWith(call(cancelMyBooking, { params: { id: String(mine._id) } }, regular), 400);
  check("re-cancelling rejected (400)", again.pass, again.detail);

  const others = await Booking.findOne({ user: regular2._id, status: "confirmed" });
  const notMine = await rejectsWith(call(cancelMyBooking, { params: { id: String(others._id) } }, regular), 403);
  check("cancel someone else's booking rejected (403)", notMine.pass, notMine.detail);

  const ghost = await rejectsWith(call(cancelMyBooking, { params: { id: new mongoose.Types.ObjectId() } }, regular), 404);
  check("cancel nonexistent booking rejected (404)", ghost.pass, ghost.detail);
}

{
  const { status, body } = await call(getAllBookings, { query: { search: "rock" } }, admin);
  const allMatch = body.data.every((b) => /rock/i.test(b.event?.title || ""));
  check("admin booking search filters by event title", status === 200 && body.data.length > 0 && allMatch, `${body.data.length} found`);
}

{
  const bad = await rejectsWith(call(setBookingStatus, { params: { id: "x" }, body: { status: "nonsense" } }, admin), 422);
  check("admin booking status rejects invalid value (422)", bad.pass, bad.detail);
}

{
  const target = await Booking.findOne({ user: regular2._id });
  const { status } = await call(deleteBooking, { params: { id: String(target._id) } }, admin);
  const gone = (await Booking.findById(target._id)) == null;
  check("admin delete booking (204 + removed)", status === 204 && gone);
}

// --- Review boundaries ---
{
  const past = await Event.findOne({ date: { $lt: new Date() } });
  const attendee = await User.findOne({
    role: "user",
    _id: { $in: await Booking.find({ event: past._id, status: "confirmed" }).distinct("user") },
  });
  const { pass, detail } = await rejectsWith(
    call(createReview, { params: { eventId: String(past._id) }, body: { rating: 6, comment: "Way out of range." } }, attendee),
    422
  );
  check("review rating above 5 rejected (422)", pass, detail);

  const { pass: p2, detail: d2 } = await rejectsWith(
    call(createReview, { params: { eventId: String(past._id) }, body: { rating: 0, comment: "Also out of range." } }, attendee),
    422
  );
  check("review rating below 1 rejected (422)", p2, d2);
}

{
  const mine = await Review.findOne({ user: regular._id });
  const edited = await call(updateReview, { params: { id: String(mine._id) }, body: { comment: "A much better, longer comment now." } }, regular);
  check("edit own review (200)", edited.status === 200 && edited.body.data.comment.length >= 10);

  const short = await rejectsWith(
    call(updateReview, { params: { id: String(mine._id) }, body: { comment: "Too short" } }, regular),
    422
  );
  check("review comment under 10 chars rejected (422)", short.pass, short.detail);

  const theirs = await Review.findOne({ user: regular2._id });
  const noEdit = await rejectsWith(call(updateReview, { params: { id: String(theirs._id) }, body: { rating: 5 } }, regular), 403);
  check("edit someone else's review rejected (403)", noEdit.pass, noEdit.detail);

  const noDelete = await rejectsWith(call(deleteReview, { params: { id: String(theirs._id) } }, regular), 403);
  check("delete someone else's review rejected (403)", noDelete.pass, noDelete.detail);

  const adminDelete = await call(deleteReview, { params: { id: String(theirs._id) } }, admin);
  check("admin can delete any review (204)", adminDelete.status === 204);
}

{
  const ghost = await rejectsWith(
    call(getEventReviews, { params: { eventId: new mongoose.Types.ObjectId() } }),
    404
  );
  check("reviews for unknown event (404)", ghost.pass, ghost.detail);
}

{
  const { body } = await call(getLatestReviews, { query: { limit: "999" } });
  check("latest reviews cap at 12", body.data.length <= 12, `${body.data.length} returned`);
}

// --- Event list / detail edges ---
{
  const { body } = await call(getEvents, { query: { category: "No Such Category" } });
  check("unknown category returns empty list", body.data.length === 0);
}

{
  const { body } = await call(getEvents, { query: { city: "Dhaka", limit: "50" } });
  check("city filter returns only that city", body.data.length > 0 && body.data.every((e) => e.city === "Dhaka"), `${body.data.length} events`);
}

{
  const { body } = await call(getEvents, { query: { priceMax: "0", limit: "50" } });
  check("priceMax=0 returns only free events", body.data.length > 0 && body.data.every((e) => e.price === 0), `${body.data.length} free events`);
}

{
  const { body } = await call(getEvents, { query: { q: "[", limit: "50" } });
  check("regex-injection query doesn't crash (escaped)", Array.isArray(body.data), `${body.data.length} results`);
}

{
  const { body, status } = await call(getEvents, { query: { page: "999" } });
  check("page beyond range returns empty + stable meta", status === 200 && body.data.length === 0 && body.meta.page === 999);
}

{
  const upcoming = await Event.find({ status: "published", date: { $gte: new Date() } });
  const draft = await Event.create({
    title: "QA Draft Detail",
    description: "Hidden from the public.",
    category: "Workshop",
    venue: "QA HQ",
    city: "Chattogram",
    date: new Date(Date.now() + 30 * 86400000),
    price: 0,
    capacity: 10,
    organizer: admin._id,
    status: "draft",
  });
  const pubDetail = await call(getEventById, { params: { id: String(upcoming[0]._id) } }, regular);
  check("public sees published event detail", pubDetail.status === 200 && pubDetail.body.data.title);

  const pubHidden = await rejectsWith(call(getEventById, { params: { id: String(draft._id) } }, regular), 404);
  check("public cannot see draft event (404)", pubHidden.pass, pubHidden.detail);

  const adminSees = await call(getEventById, { params: { id: String(draft._id) } }, admin);
  check("admin can see draft event detail", adminSees.status === 200);
}

{
  // Privilege fix: includePast is admin-only.
  const pubList = await call(getEvents, { query: { includePast: "1", limit: "50" } }, regular);
  const adminList = await call(getEvents, { query: { includePast: "1", limit: "50" } }, admin);
  const pubHasPast = pubList.body.data.some((e) => new Date(e.date) < new Date());
  const adminHasPast = adminList.body.data.some((e) => new Date(e.date) < new Date());
  check("public includePast=1 is ignored (no past events)", !pubHasPast, `${pubList.body.data.length} returned`);
  check("admin includePast=1 includes past events", adminHasPast, `${adminList.body.data.length} returned`);
}

// --- User admin edges ---
{
  const emptyName = await rejectsWith(call(updateMe, { body: { name: "   " } }, regular), 422);
  check("empty display name rejected (422)", emptyName.pass, emptyName.detail);

  const badRole = await rejectsWith(call(updateUserRole, { params: { id: String(regular2._id) }, body: { role: "superuser" } }, admin), 422);
  check("invalid role value rejected (422)", badRole.pass, badRole.detail);

  const selfRole = await rejectsWith(call(updateUserRole, { params: { id: String(admin._id) }, body: { role: "user" } }, admin), 400);
  check("admin cannot change own role (400)", selfRole.pass, selfRole.detail);

  const badActive = await rejectsWith(call(setUserStatus, { params: { id: String(regular2._id) }, body: { isActive: "yes" } }, admin), 422);
  check("non-boolean isActive rejected (422)", badActive.pass, badActive.detail);

  const selfDeactivate = await rejectsWith(call(setUserStatus, { params: { id: String(admin._id) }, body: { isActive: false } }, admin), 400);
  check("admin cannot deactivate self (400)", selfDeactivate.pass, selfDeactivate.detail);

  const secondAdmin = await User.findOne({ role: "admin", _id: { $ne: admin._id } });
  await call(deleteUser, { params: { id: String(secondAdmin._id) } }, admin);
  const lastAdmin = await rejectsWith(call(deleteUser, { params: { id: String(admin._id) } }, admin), 400);
  check("last admin cannot be deleted (400)", lastAdmin.pass, lastAdmin.detail);
  // Restore the admin so later checks are unaffected.
  await new User(secondAdmin.toObject()).save();
}

// --- Contact edges ---
{
  const missing = await rejectsWith(call(createMessage, { body: { name: "QA Tester" } }), 422);
  check("contact message missing fields rejected (422)", missing.pass, missing.detail);

  const okMsg = await call(createMessage, {
    body: { name: "QA Tester", email: "qa@example.com", subject: "QA message", body: "This is a QA test message." },
  });
  check("valid contact message created (201)", okMsg.status === 201);

  const ghostMsg = await rejectsWith(call(setMessageRead, { params: { id: new mongoose.Types.ObjectId() }, body: { isRead: true } }, admin), 404);
  check("mark unknown message read (404)", ghostMsg.pass, ghostMsg.detail);
}

/* ------------------------------------------------------------------ */
/* Section C — HTTP-level (real app)                                  */
/* ------------------------------------------------------------------ */
const { default: app } = await import("../src/app.js");
const api = app.listen(0);
const base = `http://127.0.0.1:${api.address().port}/api`;

{
  const r = await fetch(`${base}/no/such/route`);
  check("unknown route returns 404 JSON", r.status === 404 && (await r.json()).success === false);
}

{
  const r = await fetch(`${base}/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{not valid json",
  });
  check("malformed JSON body returns 400", r.status === 400, `status=${r.status}`);
}

{
  let lastStatus = 0;
  for (let i = 0; i < 11; i += 1) {
    const r = await fetch(`${base}/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: `Rate ${i}`, email: `rate${i}@example.com`, subject: "Rate limit QA", body: "Testing the hourly limit on the public contact form." }),
    });
    lastStatus = r.status;
  }
  check("contact form rate limited (11th request → 429)", lastStatus === 429, `status=${lastStatus}`);
}

{
  const r = await fetch(`${base}/health`);
  check("health endpoint still fine after rate-limit spam", r.status === 200);
}

api.close();
await mongoose.disconnect();
await server.stop();

const passed = checks.filter(Boolean).length;
console.log(`\n${passed}/${checks.length} checks passed`);
process.exit(passed === checks.length ? 0 : 1);
