// src/routes/review.route.js

const express = require("express");
const router = express.Router();

const reviewController = require("../controller/reviewController");
const validationMiddleware = require("../middleware/validationMiddleware");

const {
  createReviewSchema,
  getReviewsSchema,
  reviewIdSchema,
  updateReviewSchema,
} = require("../validationSchema/reviewValidationSchema");

// CREATE review
router.post(
  "/createReview",
  validationMiddleware(createReviewSchema),
  reviewController.createReview
);

// GET all reviews
router.get(
  "/getReviews",
  validationMiddleware(getReviewsSchema, "query"),
  reviewController.getReviews
);

// GET review by ID
router.get(
  "/:id",
  validationMiddleware(reviewIdSchema, "params"),
  reviewController.getReviewById
);

// UPDATE review
router.put(
  "/:id",
  validationMiddleware(reviewIdSchema, "params"),
  validationMiddleware(updateReviewSchema),
  reviewController.updateReview
);

// DELETE review
router.delete(
  "/:id",
  validationMiddleware(reviewIdSchema, "params"),
  reviewController.deleteReview
);

module.exports = router;