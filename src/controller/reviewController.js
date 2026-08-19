// src/controller/reviewController.js
// Assignment 3 — thin controllers: pull data from req, call the service,
// send the response. Every function is <= 4 lines of actual logic.
// No ReviewModel / DB code lives here — that's the service's job.

const reviewService = require("../service/reviewService");
const asyncHandler = require("../utils/asyncHandler");

const createReview = asyncHandler(async (req, res) => {
  const review = await reviewService.createReview(req.body);
  res.status(201).json({ success: true, message: "Review created", data: review });
});

const getReviews = asyncHandler(async (req, res) => {
  const result = await reviewService.getReviews(req.query);
  res.status(200).json({ success: true, message: "Reviews fetched", data: result });
});

const getReviewById = asyncHandler(async (req, res) => {
  const review = await reviewService.getReviewById(req.params.id);
  res.status(200).json({ success: true, message: "Review fetched", data: review });
});

const updateReview = asyncHandler(async (req, res) => {
  const review = await reviewService.updateReview(req.params.id, req.body);
  res.status(200).json({ success: true, message: "Review updated", data: review });
});

const deleteReview = asyncHandler(async (req, res) => {
  await reviewService.deleteReview(req.params.id);
  res.status(200).json({ success: true, message: "Review deleted", data: null });
});

module.exports = {
  createReview,
  getReviews,
  getReviewById,
  updateReview,
  deleteReview,
};
