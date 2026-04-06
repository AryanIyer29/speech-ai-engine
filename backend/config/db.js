// config/db.js

import mongoose from "mongoose";

// Function to connect to MongoDB
export const connectDB = async () => {
  try {
    // Connect using URI from .env
    await mongoose.connect(process.env.MONGO_URI);

    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ DB Connection Error:", error);
    process.exit(1); // Stop server if DB fails
  }
};
console.log("Connected DB:", mongoose.connection.name);