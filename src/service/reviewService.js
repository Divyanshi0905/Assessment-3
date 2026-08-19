// src/service/reviewService.js
// Assignment 3 — all DB / business logic lives here.
// No `req` or `res` anywhere in this file — that's the whole point of a
// service layer: this code can be reused from a route, a CRON job, a
// script, a test, anywhere.

const ReviewModel = require("../model/reviewModel");
const AppError = require("../utils/AppError");

// Whitelist of fields a client is allowed to sort by. Never let user input
// go straight into .sort() — that would let someone sort on arbitrary /
// unindexed fields, or in the worst case be used to probe schema shape.
const ALLOWED_SORT_FIELDS = ["rating", "createdAt"];

async function createReview(data) {
  const { title, comment, rating, reviewerName } = data;

  const alreadyReviewed = await ReviewModel.findOne({ reviewerName, title });
  if (alreadyReviewed) {
    // 409 Conflict, not 400 Bad Request: the request itself is well-formed
    // and valid — the problem is that it conflicts with the CURRENT STATE
    // of the server (a duplicate resource already exists). 400 is for
    // malformed/invalid input (bad rating, missing field, etc). See
    // README "Soch ke batao" answers for the fuller reasoning.
    throw new AppError("Aap ye review pehle de chuke ho", 409);
  }

  const review = await ReviewModel.create({ title, comment, rating, reviewerName });
  return review;
}

async function getReviews(queryParams) {
  const { status, minRating, maxRating, page = 1, limit = 10, sortBy } = queryParams;

  const filter = {};
  if (status) filter.status = status;
  if (minRating || maxRating) {
    filter.rating = {};
    if (minRating) filter.rating.$gte = minRating;
    if (maxRating) filter.rating.$lte = maxRating;
  }

  let sort = { createdAt: -1 }; // sensible default: newest first
  if (sortBy) {
    const [field, order] = sortBy.split(":");
    if (ALLOWED_SORT_FIELDS.includes(field)) {
      sort = { [field]: order === "asc" ? 1 : -1 };
    }
  }

  const [reviews, total] = await Promise.all([
    ReviewModel.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    ReviewModel.countDocuments(filter),
  ]);

  return {
    reviews,
    total,
    page,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

async function getReviewById(id) {
  const review = await ReviewModel.findById(id);
  if (!review) {
    throw new AppError("Review not found", 404);
  }
  return review;
}

async function updateReview(id, data) {
  const review = await ReviewModel.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
  if (!review) {
    throw new AppError("Review not found", 404);
  }
  return review;
}

async function deleteReview(id) {
  const review = await ReviewModel.findByIdAndDelete(id);
  if (!review) {
    throw new AppError("Review not found", 404);
  }
  return review;
}

module.exports = {
  createReview,
  getReviews,
  getReviewById,
  updateReview,
  deleteReview,
};
