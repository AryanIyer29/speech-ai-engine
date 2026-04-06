import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 15_000,
});

export type CreateInterviewRequest = {
  role: string;
  level: string;
  topic: string;
};

export async function healthCheck() {
  const { data } = await api.get("health");
  return data as { ok: boolean; service: string; time: string };
}

export async function createInterview(payload: CreateInterviewRequest) {
  const { data } = await api.post("interviews", payload);
  return data as { id: string; role: string; level: string; topic: string; createdAt: string; status: string };
}

export async function listInterviews() {
  const { data } = await api.get("interviews");
  return data as { items: unknown[] };
}

export async function getInterviewReport(id: string) {
  const { data } = await api.get(`interviews/${id}/report`);
  return data as unknown;
}

