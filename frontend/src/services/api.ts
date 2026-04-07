import axios from "axios";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5190";

export const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  timeout: 60_000, // 60s — FastAPI AI calls can be slow
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─────────────────────────────────────────
// INTERVIEW ENDPOINTS (Node → FastAPI)
// ─────────────────────────────────────────

/**
 * Start interview — uploads resume PDF + config
 * Node: POST /api/interview/start
 * Node → FastAPI: POST /upload-resume
 */
export async function startInterview(
  resumeFile: File,
  jobRole: string,
  experienceLevel: string,
  interviewType: string = "full"
): Promise<{ sessionId: string; question: string; jobRole: string }> {
  const formData = new FormData();
  formData.append("resume", resumeFile);
  formData.append("job_role", jobRole);
  formData.append("experience_level", experienceLevel);
  formData.append("interview_type", interviewType);

  const { data } = await api.post("/interview/start", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

/**
 * Submit audio answer — sends recorded webm blob
 * Node: POST /api/interview/answer
 * Node → FastAPI: POST /submit-answer
 */
export async function submitAnswer(
  sessionId: string,
  audioBlob: Blob,
  question: string
): Promise<{
  transcript: string;
  nextQuestion: string | null;
  interviewComplete: boolean;
  contentScore: number;
  fluencyScore: number;
  reasoning: string;
}> {
  const formData = new FormData();
  formData.append("sessionId", sessionId);
  formData.append("question", question);
  formData.append("audio", audioBlob, "answer.webm");

  const { data } = await api.post("/interview/answer", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

/**
 * Get full report JSON from FastAPI
 * Node: GET /api/interview/report/:sessionId
 */
export async function getInterviewReport(sessionId: string): Promise<any> {
  const { data } = await api.get(`/interview/report/${sessionId}`);
  return data;
}

/**
 * Download PDF report — returns blob
 * Node: POST /api/interview/pdf/:sessionId → FastAPI: POST /generate-pdf/{session_id}
 */
export async function downloadPdfReport(sessionId: string): Promise<Blob> {
  const response = await api.post(
    `/interview/pdf/${sessionId}`,
    {},
    { responseType: "blob" }
  );
  return response.data;
}

/**
 * End interview session explicitly
 * Node: POST /api/interview/end/:sessionId
 */
export async function endInterview(sessionId: string): Promise<any> {
  const { data } = await api.post(`/interview/end/${sessionId}`);
  return data;
}