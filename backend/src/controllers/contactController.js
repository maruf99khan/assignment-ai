import Message from "../models/Message.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { ok, noContent } from "../utils/apiResponse.js";
import { getPagination, buildPaginationMeta } from "../utils/pagination.js";

/** POST /api/contact — public: contact form submission (rate limited). */
export const createMessage = asyncHandler(async (req, res) => {
  const message = await Message.create({
    name: req.body.name,
    email: req.body.email,
    subject: req.body.subject,
    body: req.body.body,
  });
  ok(res, message, 201);
});

/** GET /api/contact — admin: inbox. ?status=unread */
export const getMessages = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.status === "unread") filter.isRead = false;

  const [messages, total] = await Promise.all([
    Message.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Message.countDocuments(filter),
  ]);
  ok(res, messages, 200, buildPaginationMeta({ page, limit, total }));
});

/** PATCH /api/contact/:id/read — admin: mark as read/unread. */
export const setMessageRead = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id);
  if (!message) throw new AppError(404, "Message not found");
  message.isRead = req.body.isRead === true;
  await message.save();
  ok(res, message);
});

/** DELETE /api/contact/:id — admin: delete a message. */
export const deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id);
  if (!message) throw new AppError(404, "Message not found");
  await message.deleteOne();
  noContent(res);
});

export default { createMessage, getMessages, setMessageRead, deleteMessage };
