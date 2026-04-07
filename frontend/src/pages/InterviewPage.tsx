import * as React from "react";
import { motion } from "framer-motion";
import { ChevronRight, ListChecks, StopCircle } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { CameraPreview } from "@/components/CameraPreview";
import { InterviewRecorder } from "@/components/InterviewRecorder";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { submitAnswer, endInterview } from "@/services/api";
import { useInterview, type QAPair } from "@/hooks/useInterview";

export default function InterviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getSession, addQAPair, setCurrentQuestion, finalizeReport } = useInterview();

  const session = id ? getSession(id) : undefined;

  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [interviewDone, setInterviewDone] = React.useState(
    session?.status === "completed"
  );
  // Track recorded blob for submission
  const audioBlobRef = React.useRef<Blob | null>(null);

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

  const currentQuestion = session.currentQuestion;
  const answeredCount = session.qaLog.length;

  // Called by InterviewRecorder when user stops recording
  const onRecorded = (result: { audioUrl: string; durationMs: number; blob?: Blob }) => {
    if (result.blob) {
      audioBlobRef.current = result.blob;
    }
  };

  const handleSubmitAnswer = async () => {
    if (!audioBlobRef.current) {
      setError("Please record your answer first.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await submitAnswer(
        session.fastApiSessionId,
        audioBlobRef.current,
        currentQuestion
      );

      const pair: QAPair = {
        question: currentQuestion,
        transcript: res.transcript,
        contentScore: res.contentScore,
        fluencyScore: res.fluencyScore,
        reasoning: res.reasoning,
        recordedAt: new Date().toISOString(),
      };

      addQAPair(id, pair);
      audioBlobRef.current = null;

      if (res.interviewComplete || !res.nextQuestion) {
        setInterviewDone(true);
        // Finalize with what we have — full report fetched on ReportPage
        finalizeReport(id, {
          overallScore: 0,
          performanceBand: "",
          fluencyScore: 0,
          contentScore: 0,
          feedback: [],
          qaLog: [...session.qaLog, pair],
          rawReport: null,
        });
        navigate(`/report/${id}`);
      } else {
        setCurrentQuestion(id, res.nextQuestion);
      }
    } catch (err: any) {
      console.error(err);
      setError(
        err?.response?.data?.error || "Failed to submit answer. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEndInterview = async () => {
    if (!window.confirm("End the interview now? You'll see your report.")) return;

    setSubmitting(true);
    try {
      await endInterview(session.fastApiSessionId);
      setInterviewDone(true);
      navigate(`/report/${id}`);
    } catch (err: any) {
      setError("Failed to end interview. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Seo
        title={`Interview — ${session.config.displayRole} (${session.config.displayLevel})`}
        description="Record your answer and simulate a real interview."
        canonicalPath={`/interview/${id}`}
      />

      <main className="container py-10 sm:py-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Mock Interview</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {session.config.displayRole} · {session.config.displayLevel} · {session.config.interviewType}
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
                variant="destructive"
                disabled={submitting}
                onClick={handleEndInterview}
              >
                <StopCircle className="mr-1 h-4 w-4" />
                End Interview
              </Button>
            </div>
          </div>
        </motion.div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">

            {/* Question + Recorder */}
            <InterviewRecorder
              question={currentQuestion}
              disabled={submitting || interviewDone}
              onRecorded={onRecorded}
            />

            {error && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive-foreground">
                {error}
              </div>
            )}

            {/* Submit button */}
            {!interviewDone && (
              <div className="flex justify-end gap-3">
                <Button
                  variant="premium"
                  onClick={handleSubmitAnswer}
                  disabled={submitting}
                >
                  {submitting ? (
                    <span className="animate-pulse">Analyzing your answer...</span>
                  ) : (
                    <>
                      Submit & Next Question
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            )}

            {/* Q&A history */}
            {session.qaLog.length > 0 && (
              <Card className="glass p-5">
                <div className="text-sm font-semibold mb-4">
                  Answered ({session.qaLog.length})
                </div>
                <div className="space-y-3">
                  {session.qaLog.map((qa, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-white/10 bg-background/40 px-4 py-3"
                    >
                      <div className="text-xs text-muted-foreground mb-1">Q{i + 1}</div>
                      <div className="text-sm font-medium">{qa.question}</div>
                      {qa.transcript && (
                        <div className="mt-2 text-xs text-muted-foreground italic">
                          "{qa.transcript}"
                        </div>
                      )}
                      <div className="mt-2 flex gap-3 text-xs">
                        <span className="text-emerald-400">
                          Content: {Math.round((qa.contentScore ?? 0) * 100)}%
                        </span>
                        <span className="text-blue-400">
                          Fluency: {Math.round((qa.fluencyScore ?? 0) * 100)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card className="glass p-5">
              <div className="text-sm font-semibold">Camera preview</div>
              <div className="mt-3 aspect-[4/5]">
                <CameraPreview className="h-full w-full" />
              </div>
              <div className="mt-3 text-xs text-muted-foreground">
                Behavior analysis coming in a future update.
              </div>
            </Card>

            <Card className="glass p-5">
              <div className="text-sm font-semibold mb-3">Session progress</div>
              <div className="text-xs text-muted-foreground space-y-1">
                <div className="flex justify-between">
                  <span>Questions answered</span>
                  <span className="text-foreground font-medium">{answeredCount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Role</span>
                  <span className="text-foreground font-medium">{session.config.displayRole}</span>
                </div>
                <div className="flex justify-between">
                  <span>Level</span>
                  <span className="text-foreground font-medium">{session.config.displayLevel}</span>
                </div>
              </div>
            </Card>

            <Card className="glass p-5">
              <div className="text-sm font-semibold">Tips</div>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                <li>Record your answer, then click "Submit & Next Question".</li>
                <li>Structure answers: Context → Action → Result.</li>
                <li>Speak clearly and avoid filler words like "um" or "uh".</li>
              </ul>
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}