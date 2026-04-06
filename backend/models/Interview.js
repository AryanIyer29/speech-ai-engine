// models/Interview.js
import mongoose from "mongoose";

// Sub-schema for Questions
const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  type: {
    type: String,
    enum: ["HR", "Technical", "Behavioral"],
    default: "HR"
  },
  createdAt: { type: Date, default: Date.now }
});

// Sub-schema for Answers
const answerSchema = new mongoose.Schema({
  answer: { type: String, required: true },
  questionIndex: { type: Number, required: true },
  score: { type: Number, default: 0 },
  feedback: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now }
});

// Main Interview Schema
const interviewSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },

    // ✅ ADDED: userId for when auth is wired
    userId: {
      type: String,
      default: "anonymous"
    },

    // ✅ ADDED: interview config fields (controller stores these)
    jobRole: {
      type: String,
      default: ""
    },
    experienceLevel: {
      type: String,
      enum: ["beginner", "intermediate", "expert"],
      default: "intermediate"
    },
    interviewType: {
      type: String,
      enum: ["full", "technical"],
      default: "full"
    },

    // Resume info
    resume: {
      fileName: { type: String, default: "" },
      uploadedAt: { type: Date, default: Date.now }
    },

    questions: { type: [questionSchema], default: [] },
    answers: { type: [answerSchema], default: [] },

    currentQuestionIndex: {
      type: Number,
      default: 0,
      min: 0
    },

    status: {
      type: String,
      enum: ["in_progress", "completed"],
      default: "in_progress"
    },

    // Final report stored after interview ends
    report: {
      overallScore: { type: Number, default: null },
      summary: { type: String, default: "" },
      details: { type: Array, default: [] }
    },

    totalScore: { type: Number, default: 0 }
  },
  { timestamps: true }
);

// Compound index for fast lookup
interviewSchema.index({ sessionId: 1, status: 1 });
interviewSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("Interview", interviewSchema);