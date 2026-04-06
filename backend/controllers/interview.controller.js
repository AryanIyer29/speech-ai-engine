import Interview from "../models/Interview.js";
import {
  uploadResume,
  submitAnswer,
  getReport,
  endInterview
} from "../services/ai.service.js";


// ------------------------------
// 🚀 START INTERVIEW
// ------------------------------
export const createInterview = async (req, res) => {
  try {
    // ✅ FIXED: frontend must send job_role, experience_level, interview_type
    // These come from req.body (form fields alongside the file)
    const { job_role, experience_level = "intermediate", interview_type = "full" } = req.body;
    const file = req.file;

    if (!job_role || !file) {
      return res.status(400).json({
        success: false,
        error: "job_role and resume file are required"
      });
    }

    // ✅ file.buffer exists because upload.middleware uses memoryStorage
    const aiRes = await uploadResume(file.buffer, job_role, experience_level, interview_type);

    // FastAPI returns: { session_id, question, job_role }
    if (!aiRes.session_id) {
      return res.status(500).json({
        success: false,
        error: "FastAPI did not return a session_id",
        detail: aiRes
      });
    }

    const firstQuestion = aiRes.question || aiRes.first_question;

    // 🧱 Save session in MongoDB Compass (local)
    const interview = await Interview.create({
      sessionId: aiRes.session_id,
      userId: req.user?._id || "anonymous",  // will be real user once auth is wired
      jobRole: job_role,
      experienceLevel: experience_level,
      interviewType: interview_type,
      resume: {
        fileName: file.originalname
      },
      questions: [],
      answers: [],
      status: "in_progress"
    });

    return res.status(201).json({
      success: true,
      sessionId: aiRes.session_id,
      question: firstQuestion,
      jobRole: aiRes.job_role
    });

  } catch (error) {
    console.error("Start Interview Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};


// ------------------------------
// ➡️ SUBMIT ANSWER + NEXT QUESTION
// NOTE: FastAPI /submit-answer expects multipart audio file
// For text-based testing, this hits FastAPI's REST path
// ------------------------------
export const nextQuestion = async (req, res) => {
  try {
    const { sessionId, answer, question } = req.body;

    if (!sessionId || !answer) {
      return res.status(400).json({
        success: false,
        error: "sessionId and answer are required"
      });
    }

    // 🔍 Find session in MongoDB
    const interview = await Interview.findOne({
      sessionId,
      status: "in_progress"
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        error: "Interview session not found or already completed"
      });
    }

    // 🔥 Call FastAPI — NOTE: submitAnswer now sends audio buffer
    // For text-only REST testing, pass answer as a Buffer of text
    const answerBuffer = Buffer.from(answer, "utf-8");
    const aiRes = await submitAnswer(sessionId, answerBuffer, "answer.wav");

    // 🧱 Store Q&A pair in MongoDB
    if (question) {
      interview.questions.push({
        question,
        type: "HR"
      });
    }

    interview.answers.push({
      answer,
      questionIndex: interview.questions.length - 1,
      score: aiRes.content_score || 0,
      feedback: aiRes.reasoning || ""
    });

    interview.currentQuestionIndex = interview.answers.length;
    await interview.save();

    return res.json({
      success: true,
      nextQuestion: aiRes.next_question,
      interviewComplete: aiRes.interview_complete,
      contentScore: aiRes.content_score,
      fluencyScore: aiRes.fluency_score,
      reasoning: aiRes.reasoning
    });

  } catch (error) {
    console.error("Next Question Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};


// ------------------------------
// 📊 GET INTERVIEW REPORT
// ------------------------------
export const getInterviewReport = async (req, res) => {
  try {
    const { sessionId } = req.params;

    // Get from FastAPI (live report)
    const report = await getReport(sessionId);

    // Also update MongoDB with final report
    await Interview.findOneAndUpdate(
      { sessionId },
      {
        report: {
          overallScore: report.session_summary?.overall_score,
          summary: report.session_summary?.performance_band,
          details: report.feedback || []
        },
        status: "completed"
      }
    );

    return res.json({
      success: true,
      data: report
    });

  } catch (error) {
    console.error("Report Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};


// ------------------------------
// 🛑 END INTERVIEW
// ------------------------------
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
          details: report.feedback || []
        },
        status: "completed"
      }
    );

    return res.json({
      success: true,
      message: "Interview ended",
      report
    });

  } catch (error) {
    console.error("End Interview Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};