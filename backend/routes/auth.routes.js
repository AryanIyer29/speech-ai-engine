import express from "express";
import passport from "passport";
import jwt from "jsonwebtoken";
import { loginUser, signupUser } from "../controllers/auth.controller.js";

const router = express.Router();

// ─────────────────────────────────────────
// EMAIL / PASSWORD AUTH
// ─────────────────────────────────────────
router.post("/signup", signupUser);
router.post("/login", loginUser);

// ─────────────────────────────────────────
// GOOGLE OAUTH
// ─────────────────────────────────────────
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
  "/google/callback",
  passport.authenticate("google", { failureRedirect: "/login", session: false }),
  (req, res) => {
    // Issue JWT and redirect to frontend with token in URL
    const token = jwt.sign(
      { userId: req.user._id, email: req.user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const frontendURL = process.env.FRONTEND_URL || "http://localhost:5173";
    res.redirect(`${frontendURL}?token=${token}`);
  }
);

export default router;