import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    password: String,           // null for Google OAuth users
    googleId: String,           // null for email/password users
    avatar: String,             // profile picture from Google
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);