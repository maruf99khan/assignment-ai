import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { adminOnly } from "../middleware/admin.js";
import { getOverview } from "../controllers/analyticsController.js";

const router = Router();

// Admin only — the platform's analytics dashboard.
router.get("/overview", protect, adminOnly, getOverview);

export default router;
