import express from "express";
import { upload } from "../middleware/upload.middleware.js";
import {
  createInterview,
  nextQuestion,
  getInterviewReport,
  endInterviewSession,
  generatePdf,
} from "../controllers/interview.controller.js";

const router = express.Router();

// POST /api/interview/start — upload resume + start FastAPI session
router.post("/start", upload.single("resume"), createInterview);

// POST /api/interview/answer — submit audio answer, get next question
router.post("/answer", upload.single("audio"), nextQuestion);

// GET /api/interview/report/:sessionId — get full report from FastAPI
router.get("/report/:sessionId", getInterviewReport);

// POST /api/interview/pdf/:sessionId — generate + return PDF from FastAPI
router.post("/pdf/:sessionId", generatePdf);

// POST /api/interview/end/:sessionId — end interview session
router.post("/end/:sessionId", endInterviewSession);

export default router;