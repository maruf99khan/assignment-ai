import AppError from "../utils/AppError.js";

/**
 * Restricts a route to administrators, based on req.user.role.
 * Must run after `protect`.
 */
export const adminOnly = (req, _res, next) => {
  if (req.user?.role !== "admin") {
    return next(new AppError(403, "Admin privileges required for this action"));
  }
  next();
};

export default adminOnly;
