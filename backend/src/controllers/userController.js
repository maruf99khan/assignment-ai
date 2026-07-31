import User from "../models/User.js";
import Booking from "../models/Booking.js";
import Review from "../models/Review.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { ok, noContent } from "../utils/apiResponse.js";
import { getPagination, buildPaginationMeta } from "../utils/pagination.js";

/** GET /api/users/me — current profile (handled by protect + this). */
export const getMe = asyncHandler(async (req, res) => {
  ok(res, req.user);
});

/** PATCH /api/users/me — update own display name / photo. */
export const updateMe = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.name !== undefined) {
    if (typeof req.body.name !== "string" || !req.body.name.trim()) {
      throw new AppError(422, "Name cannot be empty");
    }
    updates.name = req.body.name.trim();
  }
  if (req.body.photoURL !== undefined) updates.photoURL = String(req.body.photoURL).trim();

  req.user.name = updates.name ?? req.user.name;
  req.user.photoURL = updates.photoURL ?? req.user.photoURL;
  await req.user.save();

  ok(res, req.user);
});

/**
 * GET /api/users — admin: list all users with search + role filter.
 */
export const getUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  if (req.query.search) {
    const re = new RegExp(req.query.search.trim(), "i");
    filter.$or = [{ name: re }, { email: re }];
  }
  if (req.query.role === "user" || req.query.role === "admin") filter.role = req.query.role;

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  ok(res, users, 200, buildPaginationMeta({ page, limit, total }));
});

/**
 * PATCH /api/users/:id/role — admin: promote to admin or demote to user.
 * A user cannot change their own role.
 */
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!["user", "admin"].includes(role)) throw new AppError(422, "Role must be 'user' or 'admin'");

  const user = await User.findById(req.params.id);
  if (!user) throw new AppError(404, "User not found");

  if (user._id.equals(req.user._id)) {
    throw new AppError(400, "You cannot change your own role");
  }

  user.role = role;
  await user.save();
  ok(res, user);
});

/** PATCH /api/users/:id/status — admin: activate / deactivate an account. */
export const setUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  if (typeof isActive !== "boolean") throw new AppError(422, "isActive must be a boolean");

  const user = await User.findById(req.params.id);
  if (!user) throw new AppError(404, "User not found");
  if (user._id.equals(req.user._id)) {
    throw new AppError(400, "You cannot deactivate your own account");
  }

  user.isActive = isActive;
  await user.save();
  ok(res, user);
});

/**
 * DELETE /api/users/:id — admin: remove a user and their bookings/reviews.
 * The last admin cannot be removed.
 */
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError(404, "User not found");
  if (user._id.equals(req.user._id)) {
    throw new AppError(400, "You cannot delete your own account");
  }
  if (user.role === "admin") {
    const adminCount = await User.countDocuments({ role: "admin" });
    if (adminCount <= 1) throw new AppError(400, "Cannot delete the last admin account");
  }

  await Booking.deleteMany({ user: user._id });
  await Review.deleteMany({ user: user._id });
  await user.deleteOne();
  noContent(res);
});

export default { getMe, updateMe, getUsers, updateUserRole, setUserStatus, deleteUser };
