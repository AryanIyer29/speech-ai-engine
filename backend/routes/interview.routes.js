import express from "express";

import {
  createInterview,
  nextQuestion,
  getInterviewReport
} from "../controllers/interview.controller.js";
import { upload } from "../middleware/upload.middleware.js";

const router = express.Router();

// 🚀 Start Interview
router.post("/start", upload.single("resume"), createInterview);

// ➡️ Submit Answer
router.post("/answer", nextQuestion);

// 📊 Get Report
router.get("/report/:sessionId", getInterviewReport);

export default router;