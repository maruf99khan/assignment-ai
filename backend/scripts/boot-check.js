/**
 * Full-stack boot check: memory Mongo + seed + Express API + built frontend.
 *   node scripts/boot-check.js
 */
import { MongoMemoryServer } from "mongodb-memory-server";
import { spawn } from "node:child_process";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const server = await MongoMemoryServer.create();
const uri = server.getUri("happening-boot");

const seedPath = path.join(root, "scripts", "seed.js");
await new Promise((resolve) => {
  const child = spawn(process.execPath, [seedPath], { env: { ...process.env, MONGODB_URI: uri }, stdio: "ignore" });
  child.on("exit", resolve);
});

const { default: app } = await import("../src/app.js");
await mongoose.connect(uri);
const api = app.listen(0);
const base = `http://127.0.0.1:${api.address().port}/api`;
const checks = [];
const check = (name, pass, detail = "") => {
  checks.push(pass);
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
};

const j = (r) => r.json();

// API surface
check("health", (await fetch(`${base}/health`).then(j)).success);
const events = await fetch(`${base}/events?limit=3`).then(j);
check("events list", events.success && events.data.length === 3, `${events.meta.total} total`);
const latest = await fetch(`${base}/reviews/latest`).then(j);
check("latest reviews", latest.success && latest.data.length >= 3);
const cities = await fetch(`${base}/events/meta/cities`).then(j);
check("cities", cities.data.includes("Chattogram"));

// Frontend build exists and is servable
const dist = path.join(root, "..", "frontend", "dist");
const indexHtml = path.join(dist, "index.html");
check("frontend dist built", (await import("node:fs")).existsSync(indexHtml));
const html = (await import("node:fs")).readFileSync(indexHtml, "utf8");
check("index.html references bundle", html.includes("index-") && html.includes('src="/assets'));

await mongoose.disconnect();
api.close();
await server.stop();
const passed = checks.filter(Boolean).length;
console.log(`\n${passed}/${checks.length} checks passed`);
process.exit(passed === checks.length ? 0 : 1);
