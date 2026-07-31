import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { initFirebase } from "./config/firebase.js";

const PORT = process.env.PORT || 5000;

async function main() {
  initFirebase();

  if (!process.env.MONGODB_URI) {
    console.error("[boot] MONGODB_URI is missing. Copy backend/.env.example to backend/.env and fill it in.");
    process.exit(1);
  }

  await connectDB(process.env.MONGODB_URI);

  app.listen(PORT, () => {
    console.log(`[boot] Happening API running on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error("[boot] failed to start:", err.message);
  process.exit(1);
});
