import express from "express";
import passport from "passport";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js"; // ✅ IMPORTANT

const router = express.Router();


// ==========================
// 🔐 EMAIL/PASSWORD LOGIN
// ==========================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("LOGIN BODY:", req.body); // debug

    // 1️⃣ Find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found"
      });
    }

    // 2️⃣ Check password (plain for now)
    if (user.password !== password) {
      return res.status(400).json({
        message: "Invalid password"
      });
    }

    // 3️⃣ Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // 4️⃣ Send response
    res.json({
      token,
      user: {
        id: user._id,
        email: user.email
      }
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({
      message: "Server error"
    });
  }
});


// ==========================
// 🔥 GOOGLE LOGIN
// ==========================
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);


// ==========================
// 🔥 GOOGLE CALLBACK
// ==========================
router.get(
  "/google/callback",
  passport.authenticate("google", { session: false }),
  (req, res) => {
    const token = jwt.sign(
      { userId: req.user._id },
      process.env.JWT_SECRET
    );

    res.redirect(`http://localhost:5173?token=${token}`);
  }
);

export default router;