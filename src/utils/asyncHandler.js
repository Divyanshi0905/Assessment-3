// src/utils/asyncHandler.js
// Wraps an async controller function so we don't need try/catch in every
// controller. Any thrown/rejected error is forwarded to next(), which the
// global error handler (src/middleware/errorHandler.js) turns into a
// response. This is what lets each controller function stay <= 4 lines.

module.exports = function asyncHandler(fn) {
  return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
