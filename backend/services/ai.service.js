import axios from "axios";
import FormData from "form-data";

const FASTAPI_URL = process.env.FASTAPI_URL || "http://127.0.0.1:8000";
const API_KEY = process.env.FASTAPI_API_KEY;

// ------------------------------
// 🎯 Get Job Roles
// ------------------------------
export const getJobRoles = async () => {
  try {
    const res = await axios.get(`${FASTAPI_URL}/job-roles`, {
      headers: { "X-API-Key": API_KEY }
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching roles:", error.message);
    throw error;
  }
};

// ------------------------------
// 📄 Upload Resume
// FIX: FastAPI expects job_role, experience_level, interview_type
// FIX: file must be sent as buffer with correct field name "file"
// ------------------------------
export const uploadResume = async (fileBuffer, jobRole, experienceLevel = "intermediate", interviewType = "full") => {
  try {
    const formData = new FormData();

    // ✅ FIXED: correct field name is "file" (matches FastAPI File(...))
    formData.append("file", fileBuffer, {
      filename: "resume.pdf",
      contentType: "application/pdf"
    });

    // ✅ FIXED: correct field names matching FastAPI Form fields exactly
    formData.append("job_role", jobRole);
    formData.append("experience_level", experienceLevel);
    formData.append("interview_type", interviewType);

    const res = await axios.post(
      `${FASTAPI_URL}/upload-resume`,
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          "X-API-Key": API_KEY
        },
        maxBodyLength: Infinity,  // allow large PDF uploads
        maxContentLength: Infinity
      }
    );

    return res.data;

  } catch (error) {
    // Surface the actual FastAPI error detail for easier debugging
    if (error.response) {
      console.error("Upload Resume Error — FastAPI responded:", error.response.status, error.response.data);
      throw new Error(JSON.stringify(error.response.data));
    }
    console.error("Upload Resume Error:", error.message);
    throw error;
  }
};

// ------------------------------
// 🧠 Submit Answer (audio file)
// FastAPI /submit-answer expects multipart: session_id (Form) + file (audio UploadFile)
// ------------------------------
export const submitAnswer = async (sessionId, audioBuffer, filename = "answer.wav") => {
  try {
    const formData = new FormData();
    formData.append("session_id", sessionId);
    formData.append("file", audioBuffer, {
      filename,
      contentType: "audio/wav"
    });

    const res = await axios.post(
      `${FASTAPI_URL}/submit-answer`,
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          "X-API-Key": API_KEY
        },
        maxBodyLength: Infinity,
        maxContentLength: Infinity
      }
    );

    return res.data;

  } catch (error) {
    if (error.response) {
      console.error("Submit Answer Error — FastAPI responded:", error.response.status, error.response.data);
      throw new Error(JSON.stringify(error.response.data));
    }
    console.error("Submit Answer Error:", error.message);
    throw error;
  }
};

// ------------------------------
// 📊 Get Report
// ------------------------------
export const getReport = async (sessionId) => {
  try {
    const res = await axios.get(
      `${FASTAPI_URL}/get-report/${sessionId}`,
      {
        headers: { "X-API-Key": API_KEY }
      }
    );
    return res.data;
  } catch (error) {
    if (error.response) {
      console.error("Get Report Error — FastAPI responded:", error.response.status, error.response.data);
      throw new Error(JSON.stringify(error.response.data));
    }
    console.error("Get Report Error:", error.message);
    throw error;
  }
};

// ------------------------------
// 🛑 End Interview
// ------------------------------
export const endInterview = async (sessionId) => {
  try {
    const res = await axios.post(
      `${FASTAPI_URL}/end-interview/${sessionId}`,
      {},
      {
        headers: { "X-API-Key": API_KEY }
      }
    );
    return res.data;
  } catch (error) {
    if (error.response) {
      console.error("End Interview Error — FastAPI responded:", error.response.status, error.response.data);
      throw new Error(JSON.stringify(error.response.data));
    }
    console.error("End Interview Error:", error.message);
    throw error;
  }
};