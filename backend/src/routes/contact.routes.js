import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { adminOnly } from "../middleware/admin.js";
import validate from "../middleware/validate.js";
import {
  createMessage,
  getMessages,
  setMessageRead,
  deleteMessage,
} from "../controllers/contactController.js";

const router = Router();

// Public — contact form
router.post(
  "/",
  validate({
    name: "required|string,maxlen:80",
    email: "required|email,maxlen:120",
    subject: "required|string,maxlen:150",
    body: "required|string,minlen:10,maxlen:2000",
  }),
  createMessage
);

// Admin only — inbox
router.get("/", protect, adminOnly, getMessages);
router.patch("/:id/read", protect, adminOnly, validate({ isRead: "required|boolean" }), setMessageRead);
router.delete("/:id", protect, adminOnly, deleteMessage);

export default router;
