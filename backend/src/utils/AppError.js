/**
 * Operational error with an HTTP status code.
 * Thrown anywhere in the codebase and converted to a JSON
 * response by the global error handler.
 */
export class AppError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
