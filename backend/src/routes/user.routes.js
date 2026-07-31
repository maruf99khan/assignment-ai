import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { adminOnly } from "../middleware/admin.js";
import validate from "../middleware/validate.js";
import {
  getMe,
  updateMe,
  getUsers,
  updateUserRole,
  setUserStatus,
  deleteUser,
} from "../controllers/userController.js";

const router = Router();

// Authenticated
router.get("/me", protect, getMe);
router.patch("/me", protect, validate({ name: "optional|string,maxlen:80", photoURL: "optional|string" }), updateMe);

// Admin only
router.get("/", protect, adminOnly, getUsers);
router.patch(
  "/:id/role",
  protect,
  adminOnly,
  validate({ role: "required|string" }),
  updateUserRole
);
router.patch(
  "/:id/status",
  protect,
  adminOnly,
  validate({ isActive: "required|boolean" }),
  setUserStatus
);
router.delete("/:id", protect, adminOnly, deleteUser);

export default router;
