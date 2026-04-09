import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Briefcase, GraduationCap, Layers3, Play, Upload, X, Check, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Seo } from "@/components/Seo";
import { GlassCard } from "@/components/GlassCard";
import { PageTransition } from "@/components/PageTransition";
import { AuroraBackground } from "@/components/AuroraBackground";
import { startInterview } from "@/services/api";
import { type ExperienceLevel, type JobRole, useInterview } from "@/hooks/useInterview";
import { cn } from "@/components/GlassCard";
import { useToast } from "@/hooks/useToast"; // Added Toast Hook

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
  const { toast } = useToast(); // Using toast Hook

  // Ensure Location Key applies tracking logic
  const location = window.location;

  const [step, setStep] = React.useState(1);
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
      setError("Only Neural PDF format accepted.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Resume payload exceeds 5MB limit.");
      return;
    }
    setError(null);
    setResumeFile(file);
    setTimeout(() => setStep(2), 500);
  };

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setResumeFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const onStart = async () => {
    if (!resumeFile) return;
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
      toast("Failed to start session. Retry?"); // Toast fired!
      setLoading(false);
    }
  };

  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }} 
      className="flex-1 flex flex-col"
    >
      <Seo title="Configuration — AI Interview Simulator" description="Upload your resume and configure your mock interview session." canonicalPath="/setup" />
      <AuroraBackground>
        <main className="container max-w-4xl py-24 sm:py-32 px-4 z-10 flex-1 flex flex-col">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-display font-bold text-white drop-shadow-md">Session Initialization</h1>
            <p className="mt-3 text-white/50 font-body">Follow the protocol sequence to establish a neural connection.</p>
          </div>

          <div className="flex items-center justify-center mb-12 gap-4">
             {[1, 2, 3].map((s) => (
               <div key={s} className="flex items-center">
                 <div className={cn(
                   "w-10 h-10 rounded-full flex items-center justify-center font-display font-bold text-sm transition-colors duration-500",
                   step >= s ? "bg-accent-cyan text-[#080B14] shadow-[0_0_15px_rgba(6,182,212,0.6)]" : "bg-white/5 border border-white/10 text-white/30"
                 )}>
                   {step > s ? <Check size={18} strokeWidth={3} /> : s}
                 </div>
                 {s < 3 && (
                   <div className="w-16 h-1 bg-white/5 mx-2 rounded-full overflow-hidden">
                     <motion.div 
                       className="h-full bg-accent-cyan" 
                       initial={{ width: 0 }} 
                       animate={{ width: step > s ? '100%' : '0%' }}
                       transition={{ duration: 0.4 }}
                     />
                   </div>
                 )}
               </div>
             ))}
          </div>

          <div className="flex-1 w-full relative">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  <GlassCard className="p-8 sm:p-12 text-center" glow>
                     <h2 className="text-xl font-semibold mb-2">Upload Neural Profile</h2>
                     <p className="text-sm text-white/50 mb-8">Supply a PDF resume to initialize context vectors.</p>
                     
                     <div 
                       onClick={() => !resumeFile && fileInputRef.current?.click()}
                       className={cn(
                         "relative w-full max-w-lg mx-auto aspect-video rounded-3xl border-2 border-dashed flex flex-col items-center justify-center transition-all cursor-pointer group",
                         resumeFile 
                           ? "border-accent-cyan/50 bg-accent-cyan/5" 
                           : "border-white/20 bg-white/[0.02] hover:border-accent-indigo/50 hover:bg-accent-indigo/5"
                       )}
                     >
                       {resumeFile ? (
                         <div className="flex flex-col items-center">
                           <div className="w-16 h-16 rounded-2xl bg-accent-cyan/20 flex items-center justify-center mb-4">
                             <Check className="text-accent-cyan w-8 h-8" />
                           </div>
                           <h3 className="font-semibold text-white truncate max-w-[200px]">{resumeFile.name}</h3>
                           <p className="text-xs text-white/50 mt-1 px-4 py-1 rounded-full bg-white/5 border border-white/10 flex items-center gap-2">
                             {(resumeFile.size/1024).toFixed(0)} KB 
                             <button onClick={removeFile} className="hover:text-red-400 ml-2"><X size={14}/></button>
                           </p>
                         </div>
                       ) : (
                         <>
                           <Upload className="w-10 h-10 text-white/30 group-hover:text-accent-indigo mb-4 transition-colors" />
                           <span className="font-medium text-white/70">Click to deploy payload</span>
                           <span className="text-xs text-white/30 mt-2">PDF format · Max 5MB</span>
                         </>
                       )}
                       <input ref={fileInputRef} type="file" accept="application/pdf" className="hidden" onChange={handleFileChange} />
                     </div>
                     
                     <div className="mt-10">
                       <button 
                         onClick={() => setStep(2)} 
                         disabled={!resumeFile}
                         className="px-8 py-3 rounded-full bg-white/10 text-white font-medium hover:bg-white/20 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                       >
                         Continue Sequence
                       </button>
                     </div>
                  </GlassCard>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  <GlassCard className="p-8 sm:p-12" glow>
                     <div className="flex items-center justify-between mb-8">
                       <div>
                         <h2 className="text-xl font-semibold mb-1">Session Parameters</h2>
                         <p className="text-sm text-white/50">Determine the evaluation criteria.</p>
                       </div>
                       <button onClick={() => setStep(1)} className="text-xs text-white/40 hover:text-white pb-1 border-b border-white/20">Back</button>
                     </div>

                     <div className="grid sm:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <label className="text-xs font-semibold uppercase tracking-widest text-white/50 flex items-center gap-2">
                            <Briefcase size={14} className="text-accent-indigo"/> Role
                          </label>
                          <div className="grid gap-2">
                            {roles.map(r => (
                              <div key={r.value} onClick={() => setRole(r.value)} className={cn(
                                "px-4 py-3 rounded-xl border cursor-pointer transition-all",
                                role === r.value ? "bg-accent-indigo/20 border-accent-indigo shadow-[inset_0_0_15px_rgba(79,70,229,0.2)]" : "bg-white/[0.02] border-white/10 hover:border-white/30"
                              )}>
                                <span className={cn("text-sm font-medium", role === r.value ? "text-white" : "text-white/60")}>{r.label}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-8">
                           <div className="space-y-3">
                            <label className="text-xs font-semibold uppercase tracking-widest text-white/50 flex items-center gap-2">
                              <GraduationCap size={14} className="text-accent-cyan"/> Difficulty
                            </label>
                            <div className="flex bg-neural-950 p-1 rounded-xl border border-white/10 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]">
                              {levels.map(l => (
                                <button
                                  key={l.value}
                                  onClick={() => setLevel(l.value)}
                                  className={cn(
                                    "flex-1 py-2 rounded-lg text-xs font-bold transition-all",
                                    level === l.value ? "bg-accent-cyan text-neural-950 shadow-[0_0_10px_rgba(6,182,212,0.4)]" : "text-white/40 hover:text-white/80"
                                  )}
                                >
                                  {l.label}
                                </button>
                              ))}
                            </div>
                           </div>

                           <div className="space-y-3">
                            <label className="text-xs font-semibold uppercase tracking-widest text-white/50 flex items-center gap-2">
                              <Layers3 size={14} className="text-accent-violet"/> Modality
                            </label>
                            <div className="grid gap-2">
                              {interviewTypes.map(t => (
                                <div key={t.value} onClick={() => setInterviewType(t.value)} className={cn(
                                  "px-4 py-3 rounded-xl border cursor-pointer transition-all",
                                  interviewType === t.value ? "bg-accent-violet/20 border-accent-violet shadow-[inset_0_0_15px_rgba(124,58,237,0.2)]" : "bg-white/[0.02] border-white/10 hover:border-white/30"
                                )}>
                                  <span className={cn("text-sm font-medium", interviewType === t.value ? "text-white" : "text-white/60")}>{t.label}</span>
                                </div>
                              ))}
                            </div>
                           </div>
                        </div>
                     </div>

                     <div className="mt-12 text-right">
                       <button 
                         onClick={() => setStep(3)} 
                         className="px-8 py-3 rounded-full bg-white/10 text-white font-medium hover:bg-white/20 transition-colors"
                       >
                         Proceed to Launch
                       </button>
                     </div>
                  </GlassCard>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step-3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  <GlassCard className="p-8 sm:p-12 text-center" glow>
                     <h2 className="text-2xl font-display font-semibold mb-2">Pre-flight Summary</h2>
                     <p className="text-sm text-white/50 mb-10">Verify vectors before neural link insertion.</p>

                     <div className="inline-flex flex-col text-left gap-4 p-6 rounded-2xl bg-white/[0.02] border border-white/5 mb-10 min-w-[280px]">
                        <div className="flex justify-between items-center border-b border-white/10 pb-3">
                          <span className="text-white/40 text-xs uppercase tracking-wider font-semibold">Target File</span>
                          <span className="text-white text-sm font-medium">{resumeFile?.name}</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-white/10 pb-3">
                          <span className="text-white/40 text-xs uppercase tracking-wider font-semibold">Profile</span>
                          <span className="text-white text-sm font-medium">{roles.find(r => r.value === role)?.label}</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-white/10 pb-3">
                          <span className="text-white/40 text-xs uppercase tracking-wider font-semibold">Difficulty</span>
                          <span className="text-accent-cyan text-sm font-bold uppercase tracking-wider">{levels.find(l => l.value === level)?.label}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-white/40 text-xs uppercase tracking-wider font-semibold">Modality</span>
                          <span className="text-white text-sm font-medium">{interviewTypes.find(t => t.value === interviewType)?.label}</span>
                        </div>
                     </div>

                     <div className="flex justify-center gap-4">
                       <button onClick={() => setStep(2)} className="px-6 py-4 rounded-xl text-white/50 hover:text-white transition-colors">
                         Revise
                       </button>
                       <button
                         onClick={onStart}
                         disabled={loading}
                         className="relative px-10 py-4 rounded-xl font-bold text-[#080B14] bg-accent-cyan overflow-hidden shadow-[0_0_30px_rgba(6,182,212,0.5)] hover:scale-105 transition-all disabled:opacity-50 disabled:pointer-events-none group"
                       >
                         {loading && <div className="absolute inset-0 bg-white/20 animate-[pulse_2s_ease-in-out_infinite]" />}
                         <span className="relative z-10 flex items-center gap-2">
                           {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play fill="currentColor" size={18} />}
                           {loading ? "INITIALIZING NEURAL PROFILE..." : "LAUNCH INTERVIEW"}
                         </span>
                       </button>
                     </div>
                  </GlassCard>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </AuroraBackground>
    </motion.div>
  );
}