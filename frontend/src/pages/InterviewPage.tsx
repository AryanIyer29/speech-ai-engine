import * as React from "react";
import { motion } from "framer-motion";
import { ChevronRight, ListChecks } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { CameraPreview } from "@/components/CameraPreview";
import { InterviewRecorder } from "@/components/InterviewRecorder";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useInterview } from "@/hooks/useInterview";

const questionBank: { id: string; q: string }[] = [
  { id: "q1", q: "Tell me about yourself." },
  { id: "q2", q: "What is a project you're proud of, and what was your impact?" },
  { id: "q3", q: "Describe a time you handled ambiguity or changing requirements." },
  { id: "q4", q: "What are you looking for in your next role, and why?" },
];

export default function InterviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getSession, addAnswer } = useInterview();

  const session = id ? getSession(id) : undefined;
  const [idx, setIdx] = React.useState(0);

  React.useEffect(() => {
    if (!session) return;
    const answered = session.answers.length;
    setIdx(Math.min(answered, questionBank.length - 1));
  }, [session]);

  if (!id || !session) {
    return (
      <main className="container py-12">
        <Seo title="Interview — AI Interview Simulator" description="Mock interview session." canonicalPath="/interview" />
        <Card className="glass p-6">
          <div className="text-lg font-semibold">Session not found</div>
          <div className="mt-1 text-sm text-muted-foreground">
            Start a new mock interview from the setup page.
          </div>
          <div className="mt-4">
            <Button asChild variant="premium">
              <Link to="/setup">Go to setup</Link>
            </Button>
          </div>
        </Card>
      </main>
    );
  }

  const question = questionBank[idx] ?? questionBank[0];

  const onRecorded = (result: { audioUrl: string; durationMs: number }) => {
    addAnswer({
      questionId: question.id,
      question: question.q,
      audioUrl: result.audioUrl,
      durationMs: result.durationMs,
    });
  };

  const answeredCount = session.answers.length;
  const canFinish = answeredCount > 0;

  return (
    <>
      <Seo
        title={`Interview — ${session.config.role} (${session.config.level})`}
        description="Record your answer and simulate a real interview."
        canonicalPath={`/interview/${id}`}
      />

      <main className="container py-10 sm:py-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Mock interview</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {session.config.role} · {session.config.level} · {session.config.topic}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" asChild>
                <Link to="/dashboard">
                  <ListChecks />
                  Dashboard
                </Link>
              </Button>
              <Button
                variant="premium"
                disabled={!canFinish}
                onClick={() => navigate(`/report/${id}`)}
              >
                View report <ChevronRight />
              </Button>
            </div>
          </div>
        </motion.div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <InterviewRecorder question={question.q} onRecorded={onRecorded} />

            <Card className="glass p-5">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold">Progress</div>
                <div className="text-xs text-muted-foreground">
                  {Math.min(answeredCount, questionBank.length)} / {questionBank.length}
                </div>
              </div>
              <div className="mt-4 grid gap-2">
                {questionBank.map((q, i) => {
                  const done = session.answers.some((a) => a.questionId === q.id);
                  const active = i === idx;
                  return (
                    <button
                      key={q.id}
                      className={[
                        "text-left rounded-lg border border-white/10 bg-background/40 px-4 py-3 transition-colors",
                        active ? "ring-2 ring-ring" : "hover:bg-background/60",
                      ].join(" ")}
                      onClick={() => setIdx(i)}
                      type="button"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-sm font-medium">{q.q}</div>
                        <span
                          className={[
                            "text-xs rounded-full px-2 py-0.5 border",
                            done ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-white/10 text-muted-foreground",
                          ].join(" ")}
                        >
                          {done ? "Recorded" : active ? "Current" : "Pending"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="glass p-5">
              <div className="text-sm font-semibold">Camera preview</div>
              <div className="mt-3 aspect-[4/5]">
                <CameraPreview className="h-full w-full" />
              </div>
              <div className="mt-3 text-xs text-muted-foreground">
                Behavior analysis is coming later. This preview is here to match the final workflow.
              </div>
            </Card>

            <Card className="glass p-5">
              <div className="text-sm font-semibold">Tips</div>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                <li>Start with a 1-sentence summary, then 2–3 supporting points.</li>
                <li>Keep answers structured: Context → Action → Result.</li>
                <li>Speak a bit slower than usual, and pause instead of using filler words.</li>
              </ul>
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}

