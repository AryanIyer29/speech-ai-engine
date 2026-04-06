import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    default: ""
  }
});

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true
    },

    sessionId: {
      type: String,
      required: true,
      unique: true
    },

    resume: {
      fileName: String,
      uploadedAt: {
        type: Date,
        default: Date.now
      }
    },

    interview: [interviewSchema],

    report: {
      overallScore: Number,
      summary: String,
      details: Array
    },

    status: {
      type: String,
      enum: ["in_progress", "completed"],
      default: "in_progress"
    }
  },
  {
    timestamps: true
  }
);

sessionSchema.index({ userId: 1 });


export default mongoose.model("Session", sessionSchema);