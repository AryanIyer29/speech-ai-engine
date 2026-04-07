import * as React from "react";
import { motion } from "framer-motion";
import { Briefcase, GraduationCap, Layers3, Play, Upload, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { startInterview } from "@/services/api";
import { type ExperienceLevel, type JobRole, useInterview } from "@/hooks/useInterview";

// FastAPI-compatible role values + display labels
const roles: { value: JobRole; label: string }[] = [
  { value: "software_engineer", label: "Software Engineer" },
  { value: "product_manager", label: "Product Manager" },
  { value: "data_scientist", label: "Data Scientist" },
  { value: "ui_designer", label: "UI Designer" },
];

const levels: { value: ExperienceLevel; label: string }[] = [
  { value: "intern", label: "Intern" },
  { value: "junior", label: "Junior" },
  { value: "mid", label: "Mid-level" },
  { value: "senior", label: "Senior" },
];

const interviewTypes = [
  { value: "full", label: "Full Interview" },
  { value: "technical", label: "Technical Only" },
  { value: "behavioral", label: "Behavioral Only" },
];

export default function InterviewSetup() {
  const navigate = useNavigate();
  const { startSession } = useInterview();

  const [role, setRole] = React.useState<JobRole>("software_engineer");
  const [level, setLevel] = React.useState<ExperienceLevel>("junior");
  const [interviewType, setInterviewType] = React.useState("full");
  const [resumeFile, setResumeFile] = React.useState<File | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      setError("Only PDF files are accepted.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Resume must be under 5MB.");
      return;
    }
    setError(null);
    setResumeFile(file);
  };

  const removeFile = () => {
    setResumeFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const onStart = async () => {
    if (!resumeFile) {
      setError("Please upload your resume to start.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await startInterview(resumeFile, role, level, interviewType);

      const roleLabel = roles.find((r) => r.value === role)?.label ?? role;
      const levelLabel = levels.find((l) => l.value === level)?.label ?? level;

      const localId = startSession(res.sessionId, {
        role,
        level,
        interviewType,
        displayRole: roleLabel,
        displayLevel: levelLabel,
      }, res.question);

      navigate(`/interview/${localId}`);
    } catch (err: any) {
      console.error(err);
      setError(
        err?.response?.data?.error ||
        "Failed to start interview. Make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Seo
        title="Interview Setup — AI Interview Simulator"
        description="Upload your resume and configure your mock interview session."
        canonicalPath="/setup"
      />

      <main className="container py-10 sm:py-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Interview Setup</h1>
            <p className="max-w-2xl text-muted-foreground">
              Upload your resume and configure your session. Our AI will personalize questions based on your background.
            </p>
          </div>
        </motion.div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <Card className="glass lg:col-span-2">
            <CardHeader>
              <CardTitle>Configure your session</CardTitle>
              <CardDescription>All fields are required to start the AI interview.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">

              {/* Resume Upload */}
              <div className="space-y-2">
                <Label className="inline-flex items-center gap-2">
                  <Upload className="h-4 w-4 opacity-80" />
                  Resume (PDF)
                </Label>

                {!resumeFile ? (
                  <div
                    className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-white/20 bg-background/40 p-8 cursor-pointer hover:border-white/40 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-8 w-8 opacity-40 mb-2" />
                    <p className="text-sm text-muted-foreground">Click to upload your resume</p>
                    <p className="text-xs text-muted-foreground mt-1">PDF only · Max 5MB</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </div>
                ) : (
                  <div className="flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded bg-emerald-500/20 flex items-center justify-center text-xs font-bold text-emerald-300">
                        PDF
                      </div>
                      <div>
                        <div className="text-sm font-medium">{resumeFile.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {(resumeFile.size / 1024).toFixed(0)} KB
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={removeFile}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>

              {/* Role + Level */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="inline-flex items-center gap-2">
                    <Briefcase className="h-4 w-4 opacity-80" />
                    Job Role
                  </Label>
                  <Select value={role} onValueChange={(v) => setRole(v as JobRole)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="inline-flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 opacity-80" />
                    Experience Level
                  </Label>
                  <Select value={level} onValueChange={(v) => setLevel(v as ExperienceLevel)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      {levels.map((l) => (
                        <SelectItem key={l.value} value={l.value}>
                          {l.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Interview Type */}
              <div className="space-y-2">
                <Label className="inline-flex items-center gap-2">
                  <Layers3 className="h-4 w-4 opacity-80" />
                  Interview Type
                </Label>
                <Select value={interviewType} onValueChange={setInterviewType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {interviewTypes.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {error && (
                <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive-foreground">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs text-muted-foreground">
                  The AI will generate personalized questions based on your resume.
                </div>
                <Button
                  variant="premium"
                  onClick={onStart}
                  disabled={!resumeFile || loading}
                >
                  {loading ? (
                    <>
                      <span className="animate-spin mr-2">⏳</span>
                      Starting interview...
                    </>
                  ) : (
                    <>
                      <Play className="mr-1 h-4 w-4" />
                      Start Interview
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Info card */}
          <Card className="glass">
            <CardHeader>
              <CardTitle className="text-base">What to expect</CardTitle>
              <CardDescription>AI-powered real interview experience.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="rounded-lg border border-white/10 bg-background/50 p-3">
                <div className="font-medium text-foreground">Resume-based questions</div>
                <div className="mt-1">AI reads your resume and asks role-relevant questions tailored to your experience.</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-background/50 p-3">
                <div className="font-medium text-foreground">Voice answers</div>
                <div className="mt-1">Answer by recording your voice. Whisper transcribes and LLaMA evaluates your response.</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-background/50 p-3">
                <div className="font-medium text-foreground">PDF Report</div>
                <div className="mt-1">Download a detailed performance report at the end with scores and feedback.</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}