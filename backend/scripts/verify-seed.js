/**
 * Verifies the seed script end-to-end against an in-memory MongoDB.
 *   node scripts/verify-seed.js
 */
import { MongoMemoryServer } from "mongodb-memory-server";
import { spawn } from "node:child_process";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import path from "node:path";

const server = await MongoMemoryServer.create();
const uri = server.getUri("happening-seed-check");

const seedPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "seed.js");
const child = spawn(process.execPath, [seedPath], {
  env: { ...process.env, MONGODB_URI: uri },
  stdio: "inherit",
});

const code = await new Promise((resolve) => child.on("exit", resolve));
if (code !== 0) {
  console.error("SEED FAILED");
  process.exit(1);
}

const { default: Event } = await import("../src/models/Event.js");
const { default: Booking } = await import("../src/models/Booking.js");
const { default: Review } = await import("../src/models/Review.js");
const { default: User } = await import("../src/models/User.js");
const { default: Message } = await import("../src/models/Message.js");

await mongoose.connect(uri);
const [users, events, bookings, reviews, messages, admins] = await Promise.all([
  User.countDocuments(),
  Event.countDocuments(),
  Booking.countDocuments(),
  Review.countDocuments(),
  Message.countDocuments(),
  User.countDocuments({ role: "admin" }),
]);

const checks = [
  ["users >= 10", users >= 10],
  ["events >= 14 (incl. past)", events >= 14],
  ["bookings > 20", bookings > 20],
  ["reviews > 5", reviews > 5],
  ["messages == 3", messages === 3],
  ["at least 1 admin", admins >= 1],
  ["past events exist for reviews", (await Event.countDocuments({ date: { $lt: new Date() } })) >= 3],
];

let ok = true;
for (const [name, pass] of checks) {
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}`);
  if (!pass) ok = false;
}

const ratingAgg = await Review.aggregate([{ $group: { _id: null, avg: { $avg: "$rating" } } }]);
console.log(`      average seed rating: ${ratingAgg[0]?.avg.toFixed(2)}/5`);

await mongoose.disconnect();
await server.stop();
process.exit(ok ? 0 : 1);
