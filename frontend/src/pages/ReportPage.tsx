import { motion } from "framer-motion";
import { ArrowLeft, Download, Share2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { ScoreCharts } from "@/components/ScoreCharts";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useInterview } from "@/hooks/useInterview";

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="glass p-5">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-2 text-3xl font-semibold">{value}</div>
      <div className="mt-2 h-2 rounded-full bg-white/10">
        <div
          className="h-2 rounded-full bg-gradient-to-r from-blue-600 via-fuchsia-600 to-emerald-500"
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
    </Card>
  );
}

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const { getSession } = useInterview();

  const session = id ? getSession(id) : undefined;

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

  const r = session.report;

  const onShare = async () => {
    const text = `My mock interview score: ${r.overallScore}/100 (${session.config.role})`;
    try {
      // best-effort share
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const navAny: any = navigator;
      if (navAny.share) {
        await navAny.share({ title: "AI Interview Simulator Report", text, url: window.location.href });
        return;
      }
      await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
      // no toast system in MVP: rely on button label only
    } catch {
      // ignore
    }
  };

  const onDownload = () => {
    const payload = {
      id: session.id,
      createdAt: session.createdAt,
      config: session.config,
      answers: session.answers.map((a) => ({
        questionId: a.questionId,
        question: a.question,
        recordedAt: a.recordedAt,
        durationMs: a.durationMs,
      })),
      report: session.report,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `interview-report-${session.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Seo
        title={`Analysis report — ${session.config.role}`}
        description="Placeholder analysis report with metrics and charts."
        canonicalPath={`/report/${id}`}
      />

      <main className="container py-10 sm:py-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs text-muted-foreground">Analysis report</div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Overall score: <span className="text-gradient">{r.overallScore}</span>
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {session.config.role} · {session.config.level} · {session.config.topic}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link to={`/interview/${id}`}>
                  <ArrowLeft />
                  Back to interview
                </Link>
              </Button>
              <Button variant="outline" onClick={onShare}>
                <Share2 />
                Share
              </Button>
              <Button variant="premium" onClick={onDownload}>
                <Download />
                Download
              </Button>
            </div>
          </div>
        </motion.div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Fluency Score" value={r.fluencyScore} />
          <MetricCard label="Confidence Score" value={r.confidenceScore} />
          <MetricCard label="Speech Clarity" value={r.speechClarity} />
          <MetricCard label="Filler Words (lower is better)" value={r.fillerWords} />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <ScoreCharts className="lg:col-span-2" data={r.breakdown} />

          <Card className="glass p-6">
            <div className="text-sm font-semibold">Session summary</div>
            <div className="mt-3 text-sm text-muted-foreground">
              <div className="flex items-center justify-between">
                <span>Questions answered</span>
                <span className="text-foreground font-medium">{session.answers.length}</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span>Recorded</span>
                <span className="text-foreground font-medium">
                  {new Date(session.createdAt).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-white/10 bg-background/40 p-4">
              <div className="text-xs text-muted-foreground">MVP note</div>
              <div className="mt-2 text-sm">
                These metrics are placeholders. The backend API structure is ready for integrating ML speech + behavior
                analysis.
              </div>
            </div>

            <div className="mt-6">
              <Button asChild variant="outline" className="w-full">
                <Link to="/dashboard">Go to dashboard</Link>
              </Button>
            </div>
          </Card>
        </div>
      </main>
    </>
  );
}

