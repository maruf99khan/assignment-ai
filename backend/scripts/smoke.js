/**
 * Smoke test — boots the full Express app against an in-memory MongoDB
 * and exercises the public API surface. No Firebase needed.
 *
 *   npm run smoke
 */
import "dotenv/config";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

const RESULTS = [];

function check(name, ok, detail = "") {
  RESULTS.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

const server = await MongoMemoryServer.create();
process.env.MONGODB_URI = server.getUri("happening-smoke");

// Boot the app AFTER the env is set (config modules read env at import time).
const { default: app } = await import("../src/app.js");
const { connectDB } = await import("../src/config/db.js");

await connectDB(process.env.MONGODB_URI);

// Minimal seed data.
const { default: User } = await import("../src/models/User.js");
const { default: Event } = await import("../src/models/Event.js");
const { default: Booking } = await import("../src/models/Booking.js");
const { default: Review } = await import("../src/models/Review.js");

const organizer = await User.create({
  firebaseUid: "smoke-admin",
  name: "Smoke Admin",
  email: "smoke@admin.dev",
  role: "admin",
});

const event = await Event.create({
  title: "Smoke Test Concert",
  description: "A concert long enough to pass validation and be listed publicly.",
  category: "Music",
  venue: "Test Hall",
  city: "Testville",
  date: new Date(Date.now() + 7 * 86400000),
  time: "7:00 PM",
  price: 200,
  capacity: 50,
  organizer: organizer._id,
  status: "published",
});

const appServer = app.listen(0);
const base = `http://127.0.0.1:${appServer.address().port}/api`;

const j = (r) => r.json();
const get = (path) => fetch(`${base}${path}`);
const post = (path, body) =>
  fetch(`${base}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

try {
  // Health
  const health = await get("/health").then(j);
  check("GET /health returns ok", health.success && health.data.status === "ok");

  // Events: list, filters, detail, meta
  const list = await get("/events").then(j);
  check("GET /events lists seeded event", list.success && list.data.length === 1 && list.meta.total === 1);

  const filtered = await get("/events?category=Music").then(j);
  check("GET /events?category=Music filters", filtered.data.length === 1);

  const empty = await get("/events?category=Workshop").then(j);
  check("GET /events?category=Workshop is empty", empty.data.length === 0);

  const detail = await get(`/events/${event._id}`).then(j);
  check("GET /events/:id returns detail", detail.success && detail.data.title === "Smoke Test Concert");

  const missing = await get("/events/000000000000000000000000").then(j);
  check("GET /events/:id 404 handled", !missing.success && missing.message.includes("not found"));

  const categories = await get("/events/meta/categories").then(j);
  check("GET /events/meta/categories returns 10", categories.success && categories.data.length === 10);

  const cities = await get("/events/meta/cities").then(j);
  check("GET /events/meta/cities returns city", cities.success && cities.data.includes("Testville"));

  // Validation errors
  const badCategory = await post("/events", { title: "x" }).then(j);
  check("POST /events unauth 401", !badCategory.success && badCategory.message.includes("logged in"));

  const badContact = await post("/contact", { name: "x" }).then(j);
  check("POST /contact validation 422", !badContact.success && badContact.details?.email);

  const goodContact = await post("/contact", {
    name: "Smoke User",
    email: "smoke@user.dev",
    subject: "Testing contact",
    body: "This is a long enough message body to pass validation.",
  }).then(j);
  check("POST /contact stores message", goodContact.success && goodContact.data.subject === "Testing contact");

  // Rate limiting on contact (10/hour) — should hold at 10.
  let limited = false;
  for (let i = 0; i < 11; i += 1) {
    const r = await post("/contact", {
      name: "Spammer",
      email: `spam${i}@user.dev`,
      subject: "Spam",
      body: "This is a long enough message body to pass validation.",
    });
    if (r.status === 429) limited = true;
  }
  check("contact rate limit engages", limited);

  // Protected routes reject missing tokens
  const me = await get("/users/me").then(j);
  check("GET /users/me unauth 401", !me.success);

  const admin = await get("/analytics/overview").then(j);
  check("GET /analytics/overview unauth 401", !admin.success);

  // Unknown route
  const nope = await get("/nope").then(j);
  check("unknown route 404", !nope.success && nope.message.includes("Route not found"));

  const passed = RESULTS.filter((r) => r.ok).length;
  console.log(`\n${passed}/${RESULTS.length} checks passed`);
} catch (err) {
  console.error("SMOKE TEST CRASHED:", err);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
  await server.stop();
  appServer.close();
}

process.exit(process.exitCode ?? (RESULTS.every((r) => r.ok) ? 0 : 1));
