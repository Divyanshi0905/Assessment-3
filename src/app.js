// src/app.js
const express = require("express");
const reviewRoutes = require("./routes/review.route");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(express.json());

app.use("/api/reviews", reviewRoutes);

app.get("/health", (req, res) => res.json({ success: true, message: "ok" }));

// 404 for unknown routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found", data: null });
});

// Global error handler — always last
app.use(errorHandler);

module.exports = app;
