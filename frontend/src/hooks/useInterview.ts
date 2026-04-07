import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─────────────────────────────────────────
// TYPES — matched to FastAPI response shape
// ─────────────────────────────────────────

export type JobRole =
  | "software_engineer"
  | "product_manager"
  | "data_scientist"
  | "ui_designer";

export type ExperienceLevel = "intern" | "junior" | "mid" | "senior";

export type InterviewConfig = {
  role: JobRole;
  level: ExperienceLevel;
  interviewType: string;
  displayRole: string;   // human-readable label for UI
  displayLevel: string;
};

export type QAPair = {
  question: string;
  transcript: string;
  contentScore: number;
  fluencyScore: number;
  reasoning: string;
  recordedAt: string;
};

export type InterviewReport = {
  overallScore: number;
  performanceBand: string;
  fluencyScore: number;
  contentScore: number;
  feedback: string[];
  qaLog: QAPair[];
  rawReport: any; // full FastAPI report JSON
};

export type InterviewSession = {
  id: string;               // local UUID
  fastApiSessionId: string; // session_id from FastAPI
  createdAt: string;
  config: InterviewConfig;
  currentQuestion: string;
  qaLog: QAPair[];
  status: "in_progress" | "completed";
  report?: InterviewReport;
  pdfAvailable: boolean;
};

// ─────────────────────────────────────────
// STORE
// ─────────────────────────────────────────

type InterviewState = {
  activeSessionId: string | null;
  sessions: InterviewSession[];

  // Start a new session after FastAPI /upload-resume succeeds
  startSession: (
    fastApiSessionId: string,
    config: InterviewConfig,
    firstQuestion: string
  ) => string;

  // Append a Q&A pair after each answer
  addQAPair: (sessionId: string, pair: QAPair) => void;

  // Update current question
  setCurrentQuestion: (sessionId: string, question: string) => void;

  // Finalize with real report from FastAPI
  finalizeReport: (sessionId: string, report: InterviewReport) => void;

  // Mark PDF as available
  markPdfAvailable: (sessionId: string) => void;

  getSession: (id: string) => InterviewSession | undefined;
  getSessionByFastApiId: (fastApiId: string) => InterviewSession | undefined;
};

function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto)
    return crypto.randomUUID();
  return `sess_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

export const useInterviewStore = create<InterviewState>()(
  persist(
    (set, get) => ({
      activeSessionId: null,
      sessions: [],

      startSession: (fastApiSessionId, config, firstQuestion) => {
        const id = uid();
        set((state) => ({
          activeSessionId: id,
          sessions: [
            {
              id,
              fastApiSessionId,
              createdAt: new Date().toISOString(),
              config,
              currentQuestion: firstQuestion,
              qaLog: [],
              status: "in_progress",
              pdfAvailable: false,
            },
            ...state.sessions,
          ],
        }));
        return id;
      },

      addQAPair: (sessionId, pair) => {
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === sessionId
              ? { ...s, qaLog: [...s.qaLog, pair] }
              : s
          ),
        }));
      },

      setCurrentQuestion: (sessionId, question) => {
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === sessionId ? { ...s, currentQuestion: question } : s
          ),
        }));
      },

      finalizeReport: (sessionId, report) => {
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === sessionId
              ? { ...s, status: "completed", report }
              : s
          ),
        }));
      },

      markPdfAvailable: (sessionId) => {
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === sessionId ? { ...s, pdfAvailable: true } : s
          ),
        }));
      },

      getSession: (id) => get().sessions.find((s) => s.id === id),

      getSessionByFastApiId: (fastApiId) =>
        get().sessions.find((s) => s.fastApiSessionId === fastApiId),
    }),
    {
      name: "ai-interview-sessions-v2",
      partialize: (state) => ({
        activeSessionId: state.activeSessionId,
        sessions: state.sessions,
      }),
    }
  )
);

export function useInterview() {
  return useInterviewStore();
}