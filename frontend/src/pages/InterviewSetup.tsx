import * as React from "react";
import { motion } from "framer-motion";
import { Briefcase, GraduationCap, Layers3, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { type ExperienceLevel, type JobRole, useInterview } from "@/hooks/useInterview";

const roles: JobRole[] = ["Software Engineer", "Product Manager", "Data Scientist", "UI Designer"];
const levels: ExperienceLevel[] = ["Intern", "Junior", "Mid", "Senior"];
const topicsByRole: Record<JobRole, string[]> = {
  "Software Engineer": ["System design", "Behavioral", "Algorithms", "API design", "Debugging"],
  "Product Manager": ["Product sense", "Metrics", "Execution", "Strategy", "Stakeholder management"],
  "Data Scientist": ["Experiment design", "Modeling", "SQL", "Product analytics", "ML fundamentals"],
  "UI Designer": ["Portfolio walkthrough", "Design critique", "Collaboration", "UX research", "Design systems"],
};

export default function InterviewSetup() {
  const navigate = useNavigate();
  const { startSession } = useInterview();

  const [role, setRole] = React.useState<JobRole>("Software Engineer");
  const [level, setLevel] = React.useState<ExperienceLevel>("Junior");
  const [topicMode, setTopicMode] = React.useState<"suggested" | "custom">("suggested");
  const [topic, setTopic] = React.useState<string>(topicsByRole["Software Engineer"][0] ?? "Behavioral");
  const [customTopic, setCustomTopic] = React.useState<string>("");

  React.useEffect(() => {
    if (topicMode === "suggested") {
      setTopic(topicsByRole[role][0] ?? "Behavioral");
    }
  }, [role, topicMode]);

  const resolvedTopic = topicMode === "custom" ? customTopic.trim() : topic;
  const canStart = resolvedTopic.length >= 2;

  const onStart = () => {
    const id = startSession({ role, level, topic: resolvedTopic });
    navigate(`/interview/${id}`);
  };

  return (
    <>
      <Seo
        title="Interview Setup — AI Interview Simulator"
        description="Choose your role, experience level, and topic to start a mock interview."
        canonicalPath="/setup"
      />

      <main className="container py-10 sm:py-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Interview setup</h1>
            <p className="max-w-2xl text-muted-foreground">
              Pick a role and topic. The interviewer questions are placeholders — ML scoring integrates later.
            </p>
          </div>
        </motion.div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <Card className="glass lg:col-span-2">
            <CardHeader>
              <CardTitle>Configure your session</CardTitle>
              <CardDescription>Optimized for quick setup and repeat practice.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="inline-flex items-center gap-2">
                    <Briefcase className="h-4 w-4 opacity-80" />
                    Job role
                  </Label>
                  <Select value={role} onValueChange={(v) => setRole(v as JobRole)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="inline-flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 opacity-80" />
                    Experience level
                  </Label>
                  <Select value={level} onValueChange={(v) => setLevel(v as ExperienceLevel)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a level" />
                    </SelectTrigger>
                    <SelectContent>
                      {levels.map((l) => (
                        <SelectItem key={l} value={l}>
                          {l}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                <Label className="inline-flex items-center gap-2">
                  <Layers3 className="h-4 w-4 opacity-80" />
                  Topic / domain
                </Label>

                <Tabs value={topicMode} onValueChange={(v) => setTopicMode(v as "suggested" | "custom")}>
                  <TabsList>
                    <TabsTrigger value="suggested">Suggested</TabsTrigger>
                    <TabsTrigger value="custom">Custom</TabsTrigger>
                  </TabsList>

                  <TabsContent value="suggested">
                    <Select value={topic} onValueChange={setTopic}>
                      <SelectTrigger>
                        <SelectValue placeholder="Pick a topic" />
                      </SelectTrigger>
                      <SelectContent>
                        {topicsByRole[role].map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Tip: choose a narrow topic and do 2–3 rounds with different answers.
                    </p>
                  </TabsContent>

                  <TabsContent value="custom">
                    <Input
                      value={customTopic}
                      onChange={(e) => setCustomTopic(e.target.value)}
                      placeholder="e.g., LLM system design for a voice app"
                    />
                    <p className="mt-2 text-xs text-muted-foreground">
                      Custom topics will later map to tailored question banks.
                    </p>
                  </TabsContent>
                </Tabs>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs text-muted-foreground">
                  Session will start immediately and appear on your dashboard.
                </div>
                <Button variant="premium" onClick={onStart} disabled={!canStart}>
                  <Play />
                  Start interview
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="glass">
            <CardHeader>
              <CardTitle className="text-base">What you’ll do</CardTitle>
              <CardDescription>1–2 minutes per question.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="rounded-lg border border-white/10 bg-background/50 p-3">
                <div className="font-medium text-foreground">Answer out loud</div>
                <div className="mt-1">Use the mic recording control and watch the timer.</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-background/50 p-3">
                <div className="font-medium text-foreground">Review a report</div>
                <div className="mt-1">See placeholder scores and charts (ML analysis later).</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-background/50 p-3">
                <div className="font-medium text-foreground">Iterate quickly</div>
                <div className="mt-1">Your sessions are saved locally for now.</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}

