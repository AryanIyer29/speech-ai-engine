import Interview from "../models/Interview.js";
import {
  uploadResume,
  submitAnswer,
  getReport,
  endInterview,
} from "../services/ai.service.js";
import fetch from "node-fetch";
import FormData from "form-data";

const FASTAPI_URL = process.env.FASTAPI_URL || "http://127.0.0.1:8000";
const FASTAPI_API_KEY = process.env.FASTAPI_API_KEY || "";

// ─────────────────────────────────────────
// 🚀 START INTERVIEW
// POST /api/interview/start
// ─────────────────────────────────────────
export const createInterview = async (req, res) => {
  try {
    const { job_role, experience_level = "intermediate", interview_type = "full" } = req.body;
    const file = req.file;

    if (!job_role || !file) {
      return res.status(400).json({ success: false, error: "job_role and resume file are required" });
    }

    const aiRes = await uploadResume(file.buffer, job_role, experience_level, interview_type);

    if (!aiRes.session_id) {
      return res.status(500).json({ success: false, error: "FastAPI did not return a session_id", detail: aiRes });
    }

    // Save to MongoDB
    await Interview.create({
      sessionId: aiRes.session_id,
      userId: req.user?._id || "anonymous",
      jobRole: job_role,
      experienceLevel: experience_level,
      interviewType: interview_type,
      resume: { fileName: file.originalname },
      questions: [],
      answers: [],
      status: "in_progress",
    });

    return res.status(201).json({
      success: true,
      sessionId: aiRes.session_id,
      question: aiRes.question || aiRes.first_question,
      jobRole: aiRes.job_role,
    });
  } catch (error) {
    console.error("Start Interview Error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

// ─────────────────────────────────────────
// ➡️ SUBMIT AUDIO ANSWER
// POST /api/interview/answer
// ─────────────────────────────────────────
export const nextQuestion = async (req, res) => {
  try {
    const { sessionId, question } = req.body;
    const audioFile = req.file;

    if (!sessionId || !audioFile) {
      return res.status(400).json({ success: false, error: "sessionId and audio file are required" });
    }

    const interview = await Interview.findOne({ sessionId, status: "in_progress" });
    if (!interview) {
      return res.status(404).json({ success: false, error: "Session not found or already completed" });
    }

    // Send audio buffer directly to FastAPI /submit-answer
    const aiRes = await submitAnswer(sessionId, audioFile.buffer, audioFile.originalname || "answer.webm");

    // Store Q&A in MongoDB
    if (question) {
      interview.questions.push({ question, type: "AI" });
    }

    interview.answers.push({
      answer: aiRes.transcript || "",
      questionIndex: interview.questions.length - 1,
      score: aiRes.content_score || 0,
      feedback: aiRes.reasoning || "",
    });

    interview.currentQuestionIndex = interview.answers.length;
    await interview.save();

    return res.json({
      success: true,
      transcript: aiRes.transcript,
      nextQuestion: aiRes.next_question,
      interviewComplete: aiRes.interview_complete,
      contentScore: aiRes.content_score,
      fluencyScore: aiRes.fluency_score,
      reasoning: aiRes.reasoning,
    });
  } catch (error) {
    console.error("Submit Answer Error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

// ─────────────────────────────────────────
// 📊 GET REPORT
// GET /api/interview/report/:sessionId
// ─────────────────────────────────────────
export const getInterviewReport = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const report = await getReport(sessionId);

    // Update MongoDB with final scores
    await Interview.findOneAndUpdate(
      { sessionId },
      {
        report: {
          overallScore: report.session_summary?.overall_score,
          summary: report.session_summary?.performance_band,
          details: report.feedback || [],
        },
        status: "completed",
      }
    );

    return res.json({ success: true, data: report });
  } catch (error) {
    console.error("Report Error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

// ─────────────────────────────────────────
// 📄 GENERATE PDF
// POST /api/interview/pdf/:sessionId
// ─────────────────────────────────────────
export const generatePdf = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const fapiRes = await fetch(`${FASTAPI_URL}/generate-pdf/${sessionId}`, {
      method: "POST",
      headers: { "X-API-Key": FASTAPI_API_KEY },
    });

    if (!fapiRes.ok) {
      const err = await fapiRes.text();
      return res.status(fapiRes.status).json({ success: false, error: err });
    }

    const pdfBuffer = await fapiRes.buffer();

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="report-${sessionId}.pdf"`,
      "Content-Length": pdfBuffer.length,
    });

    return res.send(pdfBuffer);
  } catch (error) {
    console.error("PDF Error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

// ─────────────────────────────────────────
// 🛑 END INTERVIEW
// POST /api/interview/end/:sessionId
// ─────────────────────────────────────────
export const endInterviewSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const report = await endInterview(sessionId);

    await Interview.findOneAndUpdate(
      { sessionId },
      {
        report: {
          overallScore: report.session_summary?.overall_score,
          summary: report.session_summary?.performance_band,
          details: report.feedback || [],
        },
        status: "completed",
      }
    );

    return res.json({ success: true, message: "Interview ended", report });
  } catch (error) {
    console.error("End Interview Error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};