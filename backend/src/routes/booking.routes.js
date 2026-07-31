import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { adminOnly } from "../middleware/admin.js";
import validate from "../middleware/validate.js";
import {
  createBooking,
  getMyBookings,
  cancelMyBooking,
  getAllBookings,
  setBookingStatus,
  deleteBooking,
} from "../controllers/bookingController.js";

const router = Router();

// Authenticated (user)
router.get("/me", protect, getMyBookings);
router.post("/", protect, validate({ eventId: "required|string", quantity: "required|integer,min:1,max:10" }), createBooking);
router.patch("/:id/cancel", protect, cancelMyBooking);

// Admin only
router.get("/", protect, adminOnly, getAllBookings);
router.patch("/:id/status", protect, adminOnly, validate({ status: "required|string" }), setBookingStatus);
router.delete("/:id", protect, adminOnly, deleteBooking);

export default router;
