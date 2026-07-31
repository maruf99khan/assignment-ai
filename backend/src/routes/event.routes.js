import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { adminOnly } from "../middleware/admin.js";
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getCategories,
  getCities,
} from "../controllers/eventController.js";

const router = Router();

// Public
router.get("/", getEvents);
router.get("/meta/categories", getCategories);
router.get("/meta/cities", getCities);
router.get("/:id", getEventById);

// Admin only
router.post("/", protect, adminOnly, createEvent);
router.patch("/:id", protect, adminOnly, updateEvent);
router.delete("/:id", protect, adminOnly, deleteEvent);

export default router;
