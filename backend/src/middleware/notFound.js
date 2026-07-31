import { AppError } from "../utils/AppError.js";

/** 404 for unknown routes. */
export const notFound = (req, _res, next) => {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export default notFound;
