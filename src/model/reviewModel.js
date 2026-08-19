// src/model/reviewModel.js
// Assignment 1 — Mongoose Schema & Validation

const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters long"],
      maxlength: [80, "Title cannot be more than 80 characters long"],
    },

    comment: {
      type: String,
      required: [true, "Comment is required"],
      trim: true,
      minlength: [10, "Comment must be at least 10 characters long"],
      maxlength: [500, "Comment cannot be more than 500 characters long"],
      validate: {
        // Bonus: reject a comment that is only whitespace (e.g. "          ")
        // .trim() on the schema removes leading/trailing spaces before this
        // runs, but a string of *only* spaces becomes "" after trim, so we
        // still guard against someone bypassing trim with spaces in between.
        validator: function (value) {
          return value.trim().length >= 10;
        },
        message: "Comment cannot be just whitespace",
      },
    },

    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot be more than 5"],
      validate: {
        validator: Number.isInteger,
        message: "Rating must be a whole number (no decimals like 3.5)",
      },
    },

    reviewerName: {
      type: String,
      required: [true, "Reviewer name is required"],
      trim: true,
      minlength: [2, "Reviewer name must be at least 2 characters long"],
      maxlength: [50, "Reviewer name cannot be more than 50 characters long"],
    },

    status: {
      type: String,
      enum: {
        values: ["pending", "approved", "rejected"],
        message: "{VALUE} is not a valid status",
      },
      default: "pending",
      // NOTE (self-check Q3): default + required together is fine as long as
      // required is not also set here. We deliberately do NOT set
      // `required: true` on status — the default guarantees a value exists,
      // so requiring it too would be redundant (and if someone explicitly
      // sent an empty string it would incorrectly fail required instead of
      // falling back to the default).
    },

    isVerifiedPurchase: {
      type: Boolean,
      default: false,
    },

    // Bonus field
    helpfulCount: {
      type: Number,
      default: 0,
      min: [0, "helpfulCount cannot be negative"],
    },
  },
  {
    timestamps: true, // createdAt & updatedAt auto-managed
  }
);

module.exports = mongoose.model("review", reviewSchema);
