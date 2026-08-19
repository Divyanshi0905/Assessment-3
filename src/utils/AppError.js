// src/utils/AppError.js
// A small custom error class so the service layer can `throw` instead of
// touching res.status().send() directly. The controller / global error
// handler decides how to turn this into an HTTP response.

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // distinguishes "expected" errors from bugs
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
