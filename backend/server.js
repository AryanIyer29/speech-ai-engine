// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import session from "express-session";
import passport from "./config/passport.js";

import { connectDB } from "./config/db.js";
import interviewRoutes from "./routes/interview.routes.js";
import authRoutes from "./routes/auth.routes.js";
import testRoutes from "./routes/test.routes.js";

dotenv.config();

const app = express();

// ✅ FIXED: Middleware must be registered BEFORE routes
// Order matters: json → cors → session → passport → routes
app.use(express.json());
app.use(cors());

// ✅ Session must come before passport
app.use(
  session({
    secret: process.env.JWT_SECRET || "secret",
    resave: false,
    saveUninitialized: false  // false is safer — only saves session if something is stored
  })
);

// ✅ Passport after session
app.use(passport.initialize());
app.use(passport.session());

// Connect to MongoDB (Compass local / Atlas in prod)
connectDB();

// Routes
app.use("/api/test", testRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/interview", interviewRoutes);

// Start server
const PORT = process.env.PORT || 5190;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`✅ Interview routes mounted at /api/interview`);
  console.log(`✅ Auth routes mounted at /api/auth`);
});