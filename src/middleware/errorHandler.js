// src/middleware/errorHandler.js
// Centralised error handler. Anything thrown in a service (AppError) or any
// unexpected bug ends up here via asyncHandler's next(err).

module.exports = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : "Internal server error";

  if (!err.isOperational) {
    // Log full details for us; don't leak stack traces to the client.
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    data: null,
  });
};
