// src/validationSchema/reviewValidationSchema.js
// Assignment 2 — Joi Validation Layer
//
// IMPORTANT: every numeric/length rule here is deliberately kept IDENTICAL
// to reviewModel.js (Assignment 1). Joi runs first and rejects bad input
// before it even reaches Mongoose; Mongoose is the last line of defence
// (e.g. for any code path that doesn't go through this middleware, like a
// script or another service writing directly to the DB).

const Joi = require("joi");

// ---------------------------------------------------------------------
// POST /createReview  (body)
// Only the 4 user-supplied fields are allowed here. `status` and
// `isVerifiedPurchase` are intentionally NOT in this schema: if a client
// sent { "status": "approved" } we don't want them able to self-approve
// their own review, or fake a verified purchase. Combined with
// stripUnknown: true in the middleware, any such field is silently
// dropped instead of being saved or throwing a confusing error.
// ---------------------------------------------------------------------
const createReviewSchema = Joi.object({
  title: Joi.string().trim().min(3).max(80).required().messages({
    "string.empty": "Title is required",
    "string.min": "Title must be at least 3 characters long",
    "string.max": "Title cannot be more than 80 characters long",
    "any.required": "Title is required",
  }),

  comment: Joi.string().trim().min(10).max(500).required().messages({
    "string.empty": "Comment is required",
    "string.min": "Comment must be at least 10 characters long",
    "string.max": "Comment cannot be more than 500 characters long",
    "any.required": "Comment is required",
  }),

  rating: Joi.number().integer().min(1).max(5).required().messages({
    "number.base": "Rating must be a number",
    "number.integer": "Rating must be a whole number (no decimals like 3.5)",
    "number.min": "Rating must be at least 1",
    "number.max": "Rating cannot be more than 5",
    "any.required": "Rating is required",
  }),

  reviewerName: Joi.string().trim().min(2).max(50).required().messages({
    "string.empty": "Reviewer name is required",
    "string.min": "Reviewer name must be at least 2 characters long",
    "string.max": "Reviewer name cannot be more than 50 characters long",
    "any.required": "Reviewer name is required",
  }),
});

// ---------------------------------------------------------------------
// GET /getReviews  (query)
// Query params always arrive as strings — `convert: true` (Joi's default,
// set explicitly in the middleware) turns "5" into 5, "true" into true, etc.
// ---------------------------------------------------------------------
const getReviewsSchema = Joi.object({
  status: Joi.string()
    .valid("pending", "approved", "rejected")
    .messages({ "any.only": "status must be one of pending, approved, rejected" }),

  minRating: Joi.number().min(1).max(5),

  // Bonus: maxRating must always be greater than minRating, when both given.
  maxRating: Joi.number()
    .min(1)
    .max(5)
    .greater(Joi.ref("minRating"))
    .messages({ "number.greater": "maxRating must be greater than minRating" }),

  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(20).default(10),

  // Bonus: restrict sorting to safe, whitelisted fields only — "field:order"
  sortBy: Joi.string()
    .pattern(/^(rating|createdAt):(asc|desc)$/)
    .messages({
      "string.pattern.base":
        "sortBy must be one of 'rating:asc', 'rating:desc', 'createdAt:asc', 'createdAt:desc'",
    }),
});

// ---------------------------------------------------------------------
// params — used wherever a route has /:id (e.g. GET/PATCH/DELETE /reviews/:id)
// ---------------------------------------------------------------------
const reviewIdSchema = Joi.object({
  id: Joi.string()
    .required()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .messages({
      "string.pattern.base": "id must be a valid MongoDB ObjectId",
      "any.required": "id is required",
    }),
});

// ---------------------------------------------------------------------
// PATCH /updateReview/:id  (body) — partial update, nothing required
// individually, but the body as a whole cannot be empty.
// ---------------------------------------------------------------------
const updateReviewSchema = Joi.object({
  title: Joi.string().trim().min(3).max(80),
  comment: Joi.string().trim().min(10).max(500),
  rating: Joi.number().integer().min(1).max(5),
  reviewerName: Joi.string().trim().min(2).max(50),
})
  .min(1)
  .messages({ "object.min": "At least one field must be provided to update" });

module.exports = {
  createReviewSchema,
  getReviewsSchema,
  reviewIdSchema,
  updateReviewSchema,
};
