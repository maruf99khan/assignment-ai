import mongoose from "mongoose";
import dns from "node:dns";

/**
 * Some Windows setups leave the DNS resolver pointed at a loopback proxy
 * (127.0.0.1) that no longer exists — Windows itself falls back, but Node's
 * built-in resolver does not, so every Atlas query fails with ECONNREFUSED.
 * When that's detected, use public resolvers for this process only.
 */
function ensureWorkingDns() {
  const servers = dns.getServers();
  const hasLoopback = servers.some((s) => s.startsWith("127.") || s === "::1");
  if (hasLoopback) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
    console.log("[db] system DNS points at a loopback resolver — using 8.8.8.8 / 1.1.1.1 instead");
  }
}

export { ensureWorkingDns };

/**
 * Connects to MongoDB (Atlas in production, local in development).
 * Fails fast with a readable message instead of hanging.
 */
export async function connectDB(uri) {
  mongoose.set("strictQuery", true);
  ensureWorkingDns();

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`[db] connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.error(`[db] connection failed: ${err.message}`);
    throw err;
  }
}

export default connectDB;
