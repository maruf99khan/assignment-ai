import { Router } from "express";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import {
  getEventReviews,
  createReview,
  updateReview,
  deleteReview,
  getMyReviews,
  getLatestReviews,
} from "../controllers/reviewController.js";

const router = Router();

// Public
router.get("/events/:eventId/reviews", getEventReviews);
router.get("/latest", getLatestReviews);

// Authenticated (user)
router.post(
  "/events/:eventId/reviews",
  protect,
  validate({ rating: "required|integer,min:1,max:5", comment: "required|string,minlen:10,maxlen:800" }),
  createReview
);
router.get("/me", protect, getMyReviews);
router.patch("/:id", protect, validate({ rating: "optional|integer,min:1,max:5", comment: "optional|string,minlen:10,maxlen:800" }), updateReview);
router.delete("/:id", protect, deleteReview);

export default router;
