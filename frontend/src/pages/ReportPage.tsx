import * as React from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Download, FileText } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getInterviewReport, downloadPdfReport } from "@/services/api";
import { useInterview } from "@/hooks/useInterview";

function ScoreBar({ label, value, max = 1, isPercent = false }: {
  label: string;
  value: number;
  max?: number;
  isPercent?: boolean;
}) {
  const pct = isPercent ? value : (value / max) * 100;
  const display = isPercent ? `${Math.round(value)}%` : `${Math.round(pct)}%`;
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-xs font-medium">{display}</span>
      </div>
      <div className="h-2 rounded-full bg-white/10">
        <div
          className="h-2 rounded-full bg-gradient-to-r from-blue-600 via-fuchsia-600 to-emerald-500 transition-all duration-700"
          style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
        />
      </div>
    </div>
  );
}

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const { getSession, finalizeReport, markPdfAvailable } = useInterview();

  const session = id ? getSession(id) : undefined;

  const [report, setReport] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = React.useState(false);

  React.useEffect(() => {
    if (!session) return;

    const fetchReport = async () => {
      try {
        const res = await getInterviewReport(session.fastApiSessionId);
        setReport(res.data ?? res);

        // Save to local store so dashboard shows real data
        const summary = res.data?.session_summary ?? res.session_summary;
        const feedback = res.data?.feedback ?? res.feedback ?? [];

        finalizeReport(id!, {
          overallScore: Math.round((summary?.overall_score ?? 0) * 100),
          performanceBand: summary?.performance_band ?? "N/A",
          fluencyScore: Math.round((summary?.avg_fluency_score ?? 0) * 100),
          contentScore: Math.round((summary?.avg_content_score ?? 0) * 100),
          feedback: Array.isArray(feedback) ? feedback : [],
          qaLog: session.qaLog,
          rawReport: res.data ?? res,
        });
      } catch (err: any) {
        setError("Could not load report. The interview session may have expired.");
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [session?.fastApiSessionId]);

  const handleDownloadPdf = async () => {
    if (!session) return;
    setPdfLoading(true);
    try {
      const blob = await downloadPdfReport(session.fastApiSessionId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `interview-report-${session.fastApiSessionId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      markPdfAvailable(id!);
    } catch (err) {
      alert("PDF generation failed. Please try again.");
    } finally {
      setPdfLoading(false);
    }
  };

  if (!id || !session) {
    return (
      <main className="container py-12">
        <Seo title="Report — AI Interview Simulator" description="Interview report." canonicalPath="/report" />
        <Card className="glass p-6">
          <div className="text-lg font-semibold">Report not found</div>
          <div className="mt-1 text-sm text-muted-foreground">Go to your dashboard to view saved sessions.</div>
          <div className="mt-4">
            <Button asChild variant="premium">
              <Link to="/dashboard">Open dashboard</Link>
            </Button>
          </div>
        </Card>
      </main>
    );
  }

  const summary = report?.session_summary ?? report?.data?.session_summary;
  const feedback = report?.feedback ?? report?.data?.feedback ?? [];
  const contentScores = report?.content_scores ?? report?.data?.content_scores ?? {};
  const fluencyScores = report?.fluency_scores ?? report?.data?.fluency_scores ?? {};
  const qaLog = report?.qa_log ?? report?.data?.qa_log ?? session.qaLog;

  const overallScore = Math.round((summary?.overall_score ?? 0) * 100);
  const performanceBand = summary?.performance_band ?? "N/A";

  return (
    <>
      <Seo
        title={`Report — ${session.config.displayRole}`}
        description="Your AI interview performance report."
        canonicalPath={`/report/${id}`}
      />

      <main className="container py-10 sm:py-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs text-muted-foreground">Performance Report</div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {loading ? "Loading report..." : `Overall: ${overallScore}% — ${performanceBand}`}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {session.config.displayRole} · {session.config.displayLevel}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link to="/dashboard">
                  <ArrowLeft className="mr-1 h-4 w-4" />
                  Dashboard
                </Link>
              </Button>
              <Button
                variant="premium"
                onClick={handleDownloadPdf}
                disabled={pdfLoading || loading}
              >
                {pdfLoading ? (
                  <span className="animate-pulse">Generating PDF...</span>
                ) : (
                  <>
                    <Download className="mr-1 h-4 w-4" />
                    Download PDF Report
                  </>
                )}
              </Button>
            </div>
          </div>
        </motion.div>

        {loading && (
          <Card className="glass mt-8 p-8 text-center">
            <div className="animate-pulse text-muted-foreground">Loading your report from AI engine...</div>
          </Card>
        )}

        {error && (
          <Card className="glass mt-8 p-6 border-destructive/40">
            <div className="text-sm text-destructive-foreground">{error}</div>
          </Card>
        )}

        {!loading && !error && report && (
          <div className="mt-8 grid gap-6 lg:grid-cols-3">

            {/* Score cards */}
            <div className="lg:col-span-2 space-y-6">

              {/* Content Scores */}
              <Card className="glass p-6">
                <div className="text-sm font-semibold mb-4">Content Scores</div>
                <div className="space-y-4">
                  <ScoreBar label="Correctness" value={contentScores.correctness ?? 0} />
                  <ScoreBar label="Depth" value={contentScores.depth ?? 0} />
                  <ScoreBar label="Clarity" value={contentScores.clarity ?? 0} />
                  <ScoreBar label="Consistency" value={contentScores.consistency ?? 0} />
                  <ScoreBar label="Overall Content" value={contentScores.final_score ?? 0} />
                </div>
              </Card>

              {/* Fluency Scores */}
              <Card className="glass p-6">
                <div className="text-sm font-semibold mb-4">Fluency & Speech</div>
                <div className="space-y-4">
                  <ScoreBar label="Fluency Score" value={(fluencyScores.fluency_score ?? 0) * 100} max={100} isPercent />
                  <ScoreBar label="Speech Rate (WPM)" value={fluencyScores.speech_rate ?? 0} max={300} />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Filler words</span>
                    <span className="text-foreground">{fluencyScores.filler_count ?? 0}</span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Grammar errors</span>
                    <span className="text-foreground">{fluencyScores.grammar_errors ?? 0}</span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Lexical diversity</span>
                    <span className="text-foreground">
                      {((fluencyScores.lexical_diversity ?? 0) * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              </Card>

              {/* Q&A Log */}
              {qaLog.length > 0 && (
                <Card className="glass p-6">
                  <div className="text-sm font-semibold mb-4">
                    <FileText className="inline h-4 w-4 mr-1 opacity-70" />
                    Q&A Transcript
                  </div>
                  <div className="space-y-4">
                    {qaLog.map((qa: any, i: number) => (
                      <div
                        key={i}
                        className="rounded-lg border border-white/10 bg-background/40 p-4"
                      >
                        <div className="text-xs text-muted-foreground mb-1">Question {i + 1}</div>
                        <div className="text-sm font-medium">{qa.question}</div>
                        {(qa.transcript || qa.answer) && (
                          <div className="mt-2 text-xs text-muted-foreground italic">
                            Your answer: "{qa.transcript ?? qa.answer}"
                          </div>
                        )}
                        {qa.reasoning && (
                          <div className="mt-2 text-xs text-blue-300">
                            Feedback: {qa.reasoning}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card className="glass p-6">
                <div className="text-sm font-semibold">Summary</div>
                <div className="mt-3 space-y-2 text-xs text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Overall Score</span>
                    <span className="text-foreground font-semibold text-lg">{overallScore}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Performance Band</span>
                    <span className={`font-medium ${
                      performanceBand === "Strong"
                        ? "text-emerald-400"
                        : performanceBand === "Moderate"
                        ? "text-blue-400"
                        : "text-fuchsia-400"
                    }`}>{performanceBand}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Questions answered</span>
                    <span className="text-foreground">{summary?.total_questions ?? qaLog.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>End reason</span>
                    <span className="text-foreground capitalize">
                      {(summary?.end_reason ?? "completed").replace(/_/g, " ")}
                    </span>
                  </div>
                </div>
              </Card>

              {/* Feedback */}
              {Array.isArray(feedback) && feedback.length > 0 && (
                <Card className="glass p-6">
                  <div className="text-sm font-semibold mb-3">Feedback</div>
                  <ul className="space-y-2">
                    {feedback.map((f: string, i: number) => (
                      <li key={i} className="text-xs text-muted-foreground flex gap-2">
                        <span className="text-emerald-400 mt-0.5">•</span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              <Card className="glass p-6">
                <Button
                  className="w-full"
                  variant="premium"
                  onClick={handleDownloadPdf}
                  disabled={pdfLoading}
                >
                  <Download className="mr-1 h-4 w-4" />
                  {pdfLoading ? "Generating..." : "Download PDF Report"}
                </Button>
                <Button asChild className="w-full mt-2" variant="outline">
                  <Link to="/setup">Start New Interview</Link>
                </Button>
              </Card>
            </div>
          </div>
        )}
      </main>
    </>
  );
}