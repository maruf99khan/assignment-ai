import mongoose from "mongoose";

/**
 * Global error handler — every rejected promise ends up here.
 * Operational errors keep their status code; everything else becomes 500.
 */
export function errorHandler(err, _req, res, _next) {
  let status = err.statusCode || 500;
  let message = err.message || "Something went wrong";
  let details = err.details;

  if (err instanceof mongoose.Error.ValidationError) {
    status = 422;
    message = "Validation failed";
    details = Object.fromEntries(
      Object.entries(err.errors).map(([k, v]) => [k, v.message])
    );
  }

  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || {})[0] || "record";
    message = `A record with this ${field} already exists`;
  }

  if (err.name === "CastError") {
    status = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  if (err.name === "TokenExpiredError") {
    status = 401;
    message = "Session expired, please sign in again";
  }

  if (status >= 500) {
    console.error("[error]", err);
  }

  res.status(status).json({
    success: false,
    message,
    ...(details && { details }),
    ...(process.env.NODE_ENV !== "production" && status >= 500 ? { stack: err.stack } : {}),
  });
}

export default errorHandler;
