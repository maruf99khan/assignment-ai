import mongoose from "mongoose";

/**
 * Connects to MongoDB (Atlas in production, local in development).
 * Fails fast with a readable message instead of hanging.
 */
export async function connectDB(uri) {
  mongoose.set("strictQuery", true);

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
