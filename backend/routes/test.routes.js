import express from "express";
import Session from "../models/session.model.js";

const router = express.Router();

router.get("/create-session", async (req, res) => {
  try {
    const session = await Session.create({
      userId: "test_user",
      sessionId: "test_" + Date.now(),

      resume: {
        fileName: "test_resume.pdf"
      },

      interview: [],
      status: "in_progress"
    });

    res.json({
      message: "Session created",
      data: session
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error" });
  }
});

export default router;