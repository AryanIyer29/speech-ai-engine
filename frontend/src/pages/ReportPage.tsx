import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Download, FileText, ChevronDown } from "lucide-react";
import { Link, useParams, useLocation } from "react-router-dom";

import { Seo } from "@/components/Seo";
import { GlassCard } from "@/components/GlassCard";
import { ScoreRing } from "@/components/ScoreRing";
import { AuroraBackground } from "@/components/AuroraBackground";
import { getInterviewReport, downloadPdfReport } from "@/services/api";
import { useInterview } from "@/hooks/useInterview";
import { cn } from "@/components/GlassCard";
import { useToast } from "@/hooks/useToast";

const ShimmerSkeleton = () => (
   <div className="w-full h-full min-h-[160px] rounded-2xl bg-[linear-gradient(90deg,rgba(255,255,255,0.02)_25%,rgba(255,255,255,0.06)_50%,rgba(255,255,255,0.02)_75%)] bg-[length:200%_100%] animate-[shimmer_1.5s_infinite_linear] border border-white/5" />
);

const AccordionItem = ({ qa, i }: { qa: any, i: number }) => {
  const [open, setOpen] = React.useState(false);
  
  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden transition-colors hover:bg-white/[0.03]">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-5 text-left">
        <div className="pr-4">
           <div className="text-xs text-accent-cyan font-bold uppercase tracking-widest mb-1.5">Question {i + 1}</div>
           <div className="text-sm font-medium text-white/90 leading-relaxed">{qa.question}</div>
        </div>
        <ChevronDown className={cn("w-5 h-5 text-white/30 shrink-0 transition-transform duration-300", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
           <motion.div 
             initial={{ height: 0, opacity: 0 }} 
             animate={{ height: "auto", opacity: 1 }} 
             exit={{ height: 0, opacity: 0 }}
             className="overflow-hidden"
           >
             <div className="p-5 pt-0 border-t border-white/[0.02] mt-2 space-y-4">
                <div>
                  <div className="text-xs text-white/30 uppercase tracking-widest font-semibold mb-2">Transcript</div>
                  <div className="text-sm text-white/70 italic border-l-2 border-white/10 pl-4 py-1">"{qa.transcript ?? qa.answer}"</div>
                </div>
                {qa.reasoning && (
                  <div className="bg-accent-indigo/5 border border-accent-indigo/10 rounded-xl p-4 text-sm text-accent-indigo/90">
                     <span className="font-bold flex items-center gap-2 mb-1"><FileText size={14}/> AI Feedback</span>
                     {qa.reasoning}
                  </div>
                )}
             </div>
           </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { getSession, finalizeReport, markPdfAvailable } = useInterview();
  const { toast } = useToast();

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
        toast("Failed to parse evaluation layers.");
        setError("Neural link lost. Could not retrieve report.");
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
      a.download = `neural-report-${session.fastApiSessionId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      markPdfAvailable(id!);
    } catch (err) {
      toast("PDF compilation array critical failure.");
    } finally {
      setPdfLoading(false);
    }
  };

  if (!id || !session) {
    return (
       <motion.div
         key={location.pathname}
         initial={{ opacity: 0, y: 16 }}
         animate={{ opacity: 1, y: 0 }}
         exit={{ opacity: 0, y: -16 }}
         transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}  
         className="min-h-screen flex items-center justify-center bg-neural-950 flex-col"
       >
         <h1 className="text-2xl font-bold font-display text-white">Report Not Found</h1>
         <p className="text-white/50 mb-6 mt-2">Archive may have been deleted.</p>
         <Link to="/dashboard" className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-sm text-white">Return to Dashboard</Link>
      </motion.div>
    );
  }

  const summary = report?.session_summary ?? report?.data?.session_summary;
  const feedback = report?.feedback ?? report?.data?.feedback ?? [];
  const contentScores = report?.content_scores ?? report?.data?.content_scores ?? {};
  const fluencyScores = report?.fluency_scores ?? report?.data?.fluency_scores ?? {};
  const qaLog = report?.qa_log ?? report?.data?.qa_log ?? session.qaLog;

  const overallScore = Math.round((summary?.overall_score ?? 0) * 100);
  const performanceBand = summary?.performance_band ?? "N/A";
  
  const bandColor = 
    performanceBand === "Strong" ? "text-emerald-400" : 
    performanceBand === "Moderate" ? "text-blue-400" : "text-fuchsia-400";

  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }} 
      className="flex flex-col flex-1"
    >
      <Seo title={`Report — ${session.config.displayRole}`} description="Your AI interview performance report." canonicalPath={`/report/${id}`} />
      
      {/* Insert keyframe for shimmer if not globally defined */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .scrollbar-hide::-webkit-scrollbar {
            display: none;
        }
      `}</style>
      
      <AuroraBackground>
        <main className="container max-w-5xl py-24 sm:py-32 px-4 z-10 flex-1 flex flex-col">
           
           <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
             <div>
               <Link to="/dashboard" className="inline-flex items-center gap-2 text-white/40 hover:text-white transition-colors mb-4 text-sm font-medium">
                 <ArrowLeft size={16} /> Returns Archives
               </Link>
               <h1 className="text-4xl font-display font-bold text-white drop-shadow-md">Evaluation Complete</h1>
               <p className="mt-2 text-white/50">{session.config.displayRole} · {session.config.displayLevel}</p>
             </div>
             <button
                onClick={handleDownloadPdf}
                disabled={pdfLoading || loading}
                className="min-h-[44px] group relative px-6 py-3 rounded-xl font-medium text-white bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-50 transition-all flex items-center justify-center gap-2 overflow-hidden shrink-0"
              >
                {pdfLoading ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Download className="w-4 h-4 group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform" />
                )}
                {pdfLoading ? "Compiling..." : "Export Neural PDF"}
              </button>
           </div>

           {loading ? (
             <div className="flex-1 w-full flex flex-col gap-8 pb-12">
               {/* Skeletons match layout exactly */}
               <div className="grid lg:grid-cols-3 gap-8">
                 <div className="col-span-1 h-[400px]"><ShimmerSkeleton /></div>
                 <div className="col-span-1 lg:col-span-2 flex flex-col gap-8">
                   <div className="grid sm:grid-cols-2 gap-4">
                     <div className="h-[250px]"><ShimmerSkeleton /></div>
                     <div className="h-[250px]"><ShimmerSkeleton /></div>
                   </div>
                   <div className="h-[200px]"><ShimmerSkeleton /></div>
                   <div className="space-y-3">
                     <div className="h-[70px]"><ShimmerSkeleton /></div>
                     <div className="h-[70px]"><ShimmerSkeleton /></div>
                   </div>
                 </div>
               </div>
             </div>
           ) : error ? (
             <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-center">{error}</div>
           ) : (
             <div className="grid lg:grid-cols-3 gap-8">
                
                {/* Hero Summary */}
                <GlassCard glow className="col-span-1 flex flex-col items-center text-center p-10 h-min sticky top-32">
                   <ScoreRing score={overallScore} size={160} strokeWidth={6} />
                   <div className="mt-8">
                     <div className="text-xs text-white/40 uppercase tracking-widest font-semibold mb-1">Performance Band</div>
                     <div className={cn("text-2xl font-display font-bold", bandColor)}>{performanceBand}</div>
                   </div>
                   
                   <div className="w-full h-px bg-white/10 my-8" />
                   
                   <div className="w-full space-y-4">
                     <div className="flex justify-between items-center text-sm">
                       <span className="text-white/50">Questions Array</span>
                       <span className="font-semibold text-white">{summary?.total_questions ?? qaLog.length}</span>
                     </div>
                     <div className="flex justify-between items-center text-sm">
                       <span className="text-white/50">Algorithm</span>
                       <span className="font-semibold text-accent-indigo">LLaMA Evaluator</span>
                     </div>
                     <div className="flex justify-between items-center text-sm border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 rounded-lg mt-4">
                       <span className="text-emerald-400/80">Result</span>
                       <span className="font-bold text-emerald-400 uppercase tracking-widest text-xs">Terminated</span>
                     </div>
                   </div>
                </GlassCard>

                {/* Details */}
                <div className="col-span-1 lg:col-span-2 flex flex-col gap-8">
                   
                   <div className="grid sm:grid-cols-2 gap-4">
                      {/* Sub-scores */}
                      <GlassCard className="p-6">
                         <h3 className="text-sm font-semibold text-white/80 mb-6 flex items-center gap-2">
                           <div className="w-2 h-2 rounded-full bg-accent-cyan shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                           Content Vectors
                         </h3>
                         <div className="space-y-5">
                            {[
                              { l: "Correctness", v: contentScores.correctness ?? 0 },
                              { l: "Depth", v: contentScores.depth ?? 0 },
                              { l: "Clarity", v: contentScores.clarity ?? 0 }
                            ].map((s,i) => (
                              <div key={i}>
                                <div className="flex justify-between text-xs mb-1.5"><span className="text-white/50">{s.l}</span><span className="font-medium text-white/80">{Math.round(s.v * 100)}%</span></div>
                                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                  <motion.div initial={{ width: 0 }} animate={{ width: `${s.v * 100}%` }} transition={{ duration: 1, delay: i * 0.1 }} className="h-full bg-accent-cyan rounded-full" />
                                </div>
                              </div>
                            ))}
                         </div>
                      </GlassCard>
                      
                      <GlassCard className="p-6">
                         <h3 className="text-sm font-semibold text-white/80 mb-6 flex items-center gap-2">
                           <div className="w-2 h-2 rounded-full bg-accent-violet shadow-[0_0_8px_rgba(124,58,237,0.8)]" />
                           Delivery Metrics
                         </h3>
                         <div className="flex justify-between items-baseline mb-4">
                           <span className="text-2xl font-display font-bold text-white">{fluencyScores.speech_rate ?? 0}</span>
                           <span className="text-xs text-white/40 uppercase tracking-widest font-semibold">WPM Rate</span>
                         </div>
                         <div className="space-y-3">
                           <div className="flex justify-between py-2 border-b border-white/[0.05] text-sm">
                             <span className="text-white/50">Fillers Detected</span>
                             <span className="font-medium text-white">{fluencyScores.filler_count ?? 0}</span>
                           </div>
                           <div className="flex justify-between py-2 border-b border-white/[0.05] text-sm">
                             <span className="text-white/50">Lexical Richness</span>
                             <span className="font-medium text-white">{Math.round((fluencyScores.lexical_diversity ?? 0) * 100)}%</span>
                           </div>
                         </div>
                      </GlassCard>
                   </div>

                   {/* AI Exec summary */}
                   {Array.isArray(feedback) && feedback.length > 0 && (
                     <GlassCard className="p-8 border-l-2 border-l-accent-indigo">
                        <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-widest">Neural Summary</h3>
                        <ul className="space-y-3">
                          {feedback.map((f: string, i: number) => (
                            <li key={i} className="text-white/70 text-sm leading-relaxed flex gap-3">
                              <span className="text-accent-indigo mt-0.5 opacity-60">■</span>
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                     </GlassCard>
                   )}

                   {/* Transcript Accordions */}
                   {qaLog.length > 0 && (
                     <div className="mt-4">
                        <h3 className="text-lg font-display font-semibold text-white mb-4">Playback Log</h3>
                        <div className="space-y-3">
                           {qaLog.map((qa: any, i: number) => <AccordionItem key={i} qa={qa} i={i} /> )}
                        </div>
                     </div>
                   )}
                </div>

             </div>
           )}

        </main>
      </AuroraBackground>
    </motion.div>
  );
}