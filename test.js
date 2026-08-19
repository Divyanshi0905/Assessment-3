// test.js
// Assignment 1's required manual test cases, kept at project root so it's
// easy to run standalone: `node test.js` (needs a running MongoDB and
// MONGO_URI set, e.g. via .env)

require("dotenv").config();
const mongoose = require("mongoose");
const ReviewModel = require("./src/model/reviewModel");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/review-api-test";

async function run() {
  await mongoose.connect(MONGO_URI);
  await ReviewModel.deleteMany({}); // clean slate

  // 1. Sahi data -> save ho jaana chahiye
  try {
    const review = await ReviewModel.create({
      title: "Bahut accha product",
      comment: "Delivery fast thi aur quality bhi acchi hai",
      rating: 5,
      reviewerName: "Rahul",
    });
    console.log("[PASS] Valid data saved:", review._id.toString());
  } catch (err) {
    console.log("[FAIL] Valid data should have saved:", err.message);
  }

  // 2. rating = 6 -> error aana chahiye
  try {
    await ReviewModel.create({
      title: "Theek thak hai",
      comment: "Kaam chal jaayega, expect nahi kiya tha itna",
      rating: 6,
      reviewerName: "Priya",
    });
    console.log("[FAIL] rating=6 should have thrown an error");
  } catch (err) {
    console.log("[PASS] rating=6 rejected:", err.message);
  }

  // 3. rating = 3.5 -> error aana chahiye
  try {
    await ReviewModel.create({
      title: "Average product hai",
      comment: "Kuch khaas nahi, but chal jaata hai roz ke kaam ke liye",
      rating: 3.5,
      reviewerName: "Aman",
    });
    console.log("[FAIL] rating=3.5 should have thrown an error");
  } catch (err) {
    console.log("[PASS] rating=3.5 rejected:", err.message);
  }

  // 4. status = "blocked" -> error aana chahiye
  try {
    await ReviewModel.create({
      title: "Naya review hai ye",
      comment: "Status galat value ke saath test kar rahe hain yahan",
      rating: 4,
      reviewerName: "Sana",
      status: "blocked",
    });
    console.log("[FAIL] status=blocked should have thrown an error");
  } catch (err) {
    console.log("[PASS] status=blocked rejected:", err.message);
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Test run failed:", err);
  process.exit(1);
});
