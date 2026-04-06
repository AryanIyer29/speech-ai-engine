import { create } from "zustand";
import { persist } from "zustand/middleware";

export type JobRole = "Software Engineer" | "Product Manager" | "Data Scientist" | "UI Designer";
export type ExperienceLevel = "Intern" | "Junior" | "Mid" | "Senior";

export type InterviewConfig = {
  role: JobRole;
  level: ExperienceLevel;
  topic: string;
};

export type InterviewAnswer = {
  questionId: string;
  question: string;
  recordedAt: string;
  audioUrl?: string; // Object URL for the current session (not persisted reliably)
  durationMs: number;
};

export type InterviewReport = {
  fluencyScore: number;
  confidenceScore: number;
  speechClarity: number;
  fillerWords: number;
  overallScore: number;
  breakdown: { name: string; value: number }[];
};

export type InterviewSession = {
  id: string;
  createdAt: string;
  config: InterviewConfig;
  answers: InterviewAnswer[];
  report: InterviewReport;
};

type InterviewState = {
  activeConfig: InterviewConfig | null;
  activeSessionId: string | null;
  sessions: InterviewSession[];
  setActiveConfig: (config: InterviewConfig) => void;
  startSession: (config: InterviewConfig) => string;
  addAnswer: (answer: Omit<InterviewAnswer, "recordedAt">) => void;
  finalizeReport: (report: InterviewReport) => void;
  getSession: (id: string) => InterviewSession | undefined;
};

function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `sess_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

function nowIso() {
  return new Date().toISOString();
}

function placeholderReport(): InterviewReport {
  const fluency = 78;
  const confidence = 71;
  const clarity = 82;
  const fillerWords = 18;
  const overallScore = Math.round((fluency + confidence + clarity + (100 - fillerWords)) / 4);
  return {
    fluencyScore: fluency,
    confidenceScore: confidence,
    speechClarity: clarity,
    fillerWords,
    overallScore,
    breakdown: [
      { name: "Fluency", value: fluency },
      { name: "Confidence", value: confidence },
      { name: "Clarity", value: clarity },
      { name: "Conciseness", value: 100 - fillerWords },
    ],
  };
}

export const useInterviewStore = create<InterviewState>()(
  persist(
    (set, get) => ({
      activeConfig: null,
      activeSessionId: null,
      sessions: [],

      setActiveConfig: (config) => set({ activeConfig: config }),

      startSession: (config) => {
        const id = uid();
        set({
          activeConfig: config,
          activeSessionId: id,
          sessions: [
            {
              id,
              createdAt: nowIso(),
              config,
              answers: [],
              report: placeholderReport(),
            },
            ...get().sessions,
          ],
        });
        return id;
      },

      addAnswer: (answer) => {
        const sessionId = get().activeSessionId;
        if (!sessionId) return;
        set({
          sessions: get().sessions.map((s) =>
            s.id === sessionId
              ? {
                  ...s,
                  answers: [
                    ...s.answers,
                    {
                      ...answer,
                      recordedAt: nowIso(),
                    },
                  ],
                }
              : s,
          ),
        });
      },

      finalizeReport: (report) => {
        const sessionId = get().activeSessionId;
        if (!sessionId) return;
        set({
          sessions: get().sessions.map((s) => (s.id === sessionId ? { ...s, report } : s)),
        });
      },

      getSession: (id) => get().sessions.find((s) => s.id === id),
    }),
    {
      name: "ai-interview-sessions",
      partialize: (state) => ({
        activeConfig: state.activeConfig,
        activeSessionId: state.activeSessionId,
        sessions: state.sessions.map((s) => ({
          ...s,
          answers: s.answers.map((a) => ({
            questionId: a.questionId,
            question: a.question,
            recordedAt: a.recordedAt,
            durationMs: a.durationMs,
          })), // avoid persisting object URLs
        })),
      }),
    },
  ),
);

export function useInterview() {
  return useInterviewStore();
}

