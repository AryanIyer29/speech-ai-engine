import { motion } from "framer-motion";
import { Calendar, ChevronRight, Plus, Target } from "lucide-react";
import { Link } from "react-router-dom";

import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useInterview } from "@/hooks/useInterview";

function ScorePill({ score }: { score: number }) {
  const tone =
    score >= 85
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
      : score >= 70
        ? "border-blue-500/30 bg-blue-500/10 text-blue-300"
        : "border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-300";
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs ${tone}`}>{score}</span>;
}

export default function Dashboard() {
  const { sessions } = useInterview();

  return (
    <>
      <Seo title="Dashboard — AI Interview Simulator" description="View your previous mock interview sessions." canonicalPath="/dashboard" />

      <main className="container py-10 sm:py-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Dashboard</h1>
              <p className="mt-1 text-sm text-muted-foreground">Your saved mock interview sessions (local-first MVP).</p>
            </div>
            <Button asChild variant="premium">
              <Link to="/setup">
                <Plus />
                New interview
              </Link>
            </Button>
          </div>
        </motion.div>

        {sessions.length === 0 ? (
          <Card className="glass mt-8 p-8 text-center">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
              <Target className="h-6 w-6" />
            </div>
            <div className="mt-4 text-lg font-semibold">No sessions yet</div>
            <div className="mt-2 text-sm text-muted-foreground">Start a mock interview to generate your first report.</div>
            <div className="mt-6">
              <Button asChild variant="premium">
                <Link to="/setup">Start Mock Interview</Link>
              </Button>
            </div>
          </Card>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sessions.map((s) => (
              <Card key={s.id} className="glass p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">{s.config.role}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {s.config.level} · {s.config.topic}
                    </div>
                  </div>
                  <ScorePill score={s.report.overallScore} />
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <Calendar className="h-4 w-4 opacity-70" />
                    {new Date(s.createdAt).toLocaleDateString()}
                  </span>
                  <span>{s.answers.length} answer(s)</span>
                </div>

                <div className="mt-5 flex gap-2">
                  <Button asChild variant="outline" className="w-full">
                    <Link to={`/interview/${s.id}`}>Continue</Link>
                  </Button>
                  <Button asChild variant="premium" className="w-full">
                    <Link to={`/report/${s.id}`}>
                      View report <ChevronRight />
                    </Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </>
  );
}

