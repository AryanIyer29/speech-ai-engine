import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, StopCircle } from "lucide-react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { RecordButton } from "@/components/RecordButton";
import { Seo } from "@/components/Seo";
import { submitAnswer, endInterview } from "@/services/api";
import { useInterview, type QAPair } from "@/hooks/useInterview";
import { cn } from "@/components/GlassCard";
import { useToast } from "@/hooks/useToast";

function formatTime(ms: number) {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const AudioWaveform = ({ isListening }: { isListening: boolean }) => {
  const [isMobile, setIsMobile] = React.useState(false);
  React.useEffect(() => {
    setIsMobile(window.innerWidth < 1024);
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  
  const bars = isMobile ? 10 : 24;

  return (
    <div className="flex items-center justify-center gap-1.5 h-32 w-full mt-4">
      {Array.from({ length: bars }).map((_, i) => (
         <motion.div
           key={i}
           className="w-1.5 sm:w-2 bg-accent-cyan rounded-full"
           animate={isListening ? { height: [8, Math.random() * 80 + 20, 8] } : { height: 8 }}
           transition={isListening ? { repeat: Infinity, duration: 0.5 + Math.random() * 0.5, ease: "easeInOut" } : { duration: 0.3 }}
         />
      ))}
    </div>
  );
};

export default function InterviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { getSession, addQAPair, setCurrentQuestion, finalizeReport } = useInterview();
  const session = id ? getSession(id) : undefined;
  
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [interviewDone, setInterviewDone] = React.useState(session?.status === "completed");

  const [isRecording, setIsRecording] = React.useState(false);
  const [elapsedMs, setElapsedMs] = React.useState(0);
  const [audioUrl, setAudioUrl] = React.useState<string | null>(null);
  const audioBlobRef = React.useRef<Blob | null>(null);
  
  const chunksRef = React.useRef<BlobPart[]>([]);
  const recorderRef = React.useRef<MediaRecorder | null>(null);
  const startedAtRef = React.useRef<number | null>(null);
  const timerRef = React.useRef<number | null>(null);
  
  const stopTimer = React.useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);
  
  React.useEffect(() => {
    return () => {
      stopTimer();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (isRecording) {
        setIsRecording(false);
        recorderRef.current?.stop();
      }
    };
  }, [audioUrl, stopTimer, isRecording]);
  
  const toggleRecording = async () => {
    if (submitting || interviewDone) return;
    
    if (isRecording) {
      stopTimer();
      setIsRecording(false);
      recorderRef.current?.stop();
    } else {
      setError(null);
      setAudioUrl(null);
      setElapsedMs(0);
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setError("Microphone not supported.");
          return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
        recorderRef.current = recorder;
        chunksRef.current = [];
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
        };
        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          if (chunksRef.current.length > 0) {
            const blob = new Blob(chunksRef.current, { type: "audio/webm" });
            const url = URL.createObjectURL(blob);
            setAudioUrl(url);
            audioBlobRef.current = blob;
          }
        };
        recorder.start(250);
        startedAtRef.current = Date.now();
        setIsRecording(true);
        timerRef.current = window.setInterval(() => {
          if (!startedAtRef.current) return;
          setElapsedMs(Date.now() - startedAtRef.current);
        }, 200);
      } catch (e) {
        setError("Microphone permission denied.");
      }
    }
  };
  
  const handleSubmitAnswer = async () => {
    if (!audioBlobRef.current || !session) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await submitAnswer(session.fastApiSessionId, audioBlobRef.current, session.currentQuestion);
      const pair: QAPair = {
        question: session.currentQuestion,
        transcript: res.transcript,
        contentScore: res.contentScore,
        fluencyScore: res.fluencyScore,
        reasoning: res.reasoning,
        recordedAt: new Date().toISOString(),
      };
      addQAPair(id!, pair);
      audioBlobRef.current = null;
      setAudioUrl(null);
      setElapsedMs(0);
      
      if (res.interviewComplete || !res.nextQuestion) {
        setInterviewDone(true);
        finalizeReport(id!, {
          overallScore: 0, performanceBand: "", fluencyScore: 0, contentScore: 0, feedback: [], qaLog: [...session.qaLog, pair], rawReport: null,
        });
        navigate(`/report/${id}`);
      } else {
        setCurrentQuestion(id!, res.nextQuestion);
      }
    } catch (err: any) {
      console.error(err);
      toast("Failed to submit neural payload. Retrying available.");
      setError(err?.response?.data?.error || "Neural transmission failed.");
    } finally {
      setSubmitting(false);
    }
  };
  
  const handleEndInterview = async () => {
    if (!session || !window.confirm("Terminate link and compile report?")) return;
    setSubmitting(true);
    try {
      await endInterview(session.fastApiSessionId);
      setInterviewDone(true);
      navigate(`/report/${id}`);
    } catch (err: any) {
      toast("Failed to end session gracefully.");
      setError("Termination failed.");
    } finally {
      setSubmitting(false);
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
        <h1 className="text-2xl font-bold font-display text-white">Link Terminated</h1>
        <p className="text-white/50 mb-6 mt-2">Session context not found.</p>
        <Link to="/setup" className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white text-sm">Return to Setup</Link>
      </motion.div>
    );
  }

  const answeredCount = session.qaLog.length;
  const currentQNum = answeredCount + 1;
  const totalQEst = 6; 

  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }} 
      className="min-h-screen flex flex-col bg-neural-950 overflow-hidden relative"
    >
      <Seo title={`Interview — ${session.config.displayRole}`} description="Mock interview session." canonicalPath={`/interview/${id}`} />
      
      <div className="absolute inset-0 top-0 left-0 w-full h-full bg-accent-indigo opacity-5 blur-[120px] rounded-full animate-aurora pointer-events-none" />
      
      {/* Top Bar */}
      <header className="relative z-20 flex items-center justify-between px-6 py-4 border-b border-white/[0.05] bg-white/[0.01] backdrop-blur-md shrink-0">
         <div className="flex items-center gap-4">
           <Link to="/dashboard" className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 transition-colors">
              <ChevronRight className="rotate-180 w-5 h-5" />
           </Link>
           <div>
             <div className="text-xs uppercase tracking-widest text-white/40 font-semibold">{session.config.displayRole}</div>
             <div className="text-sm font-medium text-white/80">{session.config.displayLevel} Modality</div>
           </div>
         </div>
         <button onClick={handleEndInterview} disabled={submitting} className="flex items-center gap-2 px-4 py-2 rounded-full border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors text-sm font-medium shrink-0">
            <StopCircle className="w-4 h-4" /> <span className="hidden sm:inline">End Session</span>
         </button>
      </header>

      {/* Split View - Vertical on mobile, horizontal on lg */}
      <div className="flex-1 flex flex-col lg:flex-row relative z-10 w-full overflow-hidden">
         
         {/* LEFT: AI Question Panel */}
         <div className="w-full lg:w-[55%] lg:border-r border-white/[0.05] p-6 sm:p-8 lg:p-14 flex flex-col relative overflow-y-auto lg:overflow-hidden min-h-[40vh]">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent-indigo/10 blur-[100px] rounded-full pointer-events-none" />
            
            <div className="flex items-center gap-3 mb-8 lg:mb-10 shrink-0">
              <div className="w-8 h-8 rounded-full bg-accent-indigo flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.5)]">
                 <span className="text-xs font-black text-white">AI</span>
              </div>
              <span className="text-sm font-semibold tracking-widest uppercase text-accent-indigo">Question {currentQNum}</span>
            </div>

            <div className="flex-1 flex flex-col items-start lg:justify-center max-w-2xl w-full">
               
               {/* Skeleton or Text */}
               {submitting ? (
                 <div className="w-full space-y-4">
                   <div className="h-8 lg:h-12 w-[90%] rounded-xl bg-[linear-gradient(90deg,rgba(255,255,255,0.04)_25%,rgba(255,255,255,0.08)_50%,rgba(255,255,255,0.04)_75%)] bg-[length:200%_100%] animate-[shimmer_1.5s_infinite_linear]" />
                   <div className="h-8 lg:h-12 w-[70%] rounded-xl bg-[linear-gradient(90deg,rgba(255,255,255,0.04)_25%,rgba(255,255,255,0.08)_50%,rgba(255,255,255,0.04)_75%)] bg-[length:200%_100%] animate-[shimmer_1.5s_infinite_linear]" />
                   <div className="h-8 lg:h-12 w-[85%] rounded-xl bg-[linear-gradient(90deg,rgba(255,255,255,0.04)_25%,rgba(255,255,255,0.08)_50%,rgba(255,255,255,0.04)_75%)] bg-[length:200%_100%] animate-[shimmer_1.5s_infinite_linear]" />
                 </div>
               ) : (
                 <motion.h2 
                   key={session.currentQuestion}
                   className="text-2xl sm:text-3xl lg:text-4xl font-display font-medium leading-normal lg:leading-tight text-white/90"
                   initial="hidden" animate="visible"
                   variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
                 >
                   {session.currentQuestion.split(" ").map((word, idx) => (
                      <motion.span 
                        key={idx} 
                        className="inline-block mr-2"
                        variants={{
                          hidden: { opacity: 0, y: 10 },
                          visible: { opacity: 1, y: 0 }
                        }}
                      >
                        {word}
                      </motion.span>
                   ))}
                 </motion.h2>
               )}

               {/* AI Reactivity Orb */}
               <div className="mt-12 lg:mt-20 self-center shrink-0">
                  <div className="relative w-24 h-24 lg:w-32 lg:h-32 flex items-center justify-center">
                     <motion.div 
                       className="absolute inset-0 rounded-full border border-accent-indigo/30 border-dashed"
                       animate={{ rotate: submitting ? 720 : 360 }}
                       transition={{ duration: submitting ? 5 : 15, repeat: Infinity, ease: "linear" }}
                     />
                     <motion.div 
                       className="absolute inset-2 rounded-full border border-accent-cyan/20 border-dotted"
                       animate={{ rotate: submitting ? -720 : -360 }}
                       transition={{ duration: submitting ? 6 : 20, repeat: Infinity, ease: "linear" }}
                     />
                     <div className={cn(
                       "rounded-full bg-gradient-to-tr from-accent-indigo to-accent-cyan blur-[2px] transition-all duration-300",
                       submitting ? "w-12 h-12 lg:w-16 lg:h-16 shadow-[0_0_50px_rgba(6,182,212,0.8)] animate-pulse" : "w-12 h-12 lg:w-16 lg:h-16 shadow-[0_0_30px_rgba(79,70,229,0.5)] animate-[pulse_3s_ease-in-out_infinite]"
                     )} />
                  </div>
               </div>
            </div>
         </div>

         {/* RIGHT: User Response Panel */}
         <div className="w-full lg:w-[45%] flex flex-col items-center justify-center p-6 sm:p-8 lg:p-14 relative bg-black/20 overflow-y-auto min-h-[50vh] border-t border-white/5 lg:border-t-0">
            {error && (
              <div className="absolute top-4 lg:top-8 left-1/2 -translate-x-1/2 w-[90%] max-w-[320px] px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center">
                {error}
              </div>
            )}
            
            <div className="flex-1 flex flex-col items-center justify-center w-full max-w-md my-auto pb-10 lg:pb-0">
               
               {/* Show Processing or Recording UI */}
               <AnimatePresence mode="wait">
                 {submitting ? (
                   <motion.div 
                     key="submitting"
                     initial={{ opacity: 0, scale: 0.9 }}
                     animate={{ opacity: 1, scale: 1 }}
                     exit={{ opacity: 0 }}
                     className="flex flex-col items-center"
                   >
                     <div className="flex gap-2 mb-6">
                       <span className="w-3 h-3 rounded-full bg-accent-cyan animate-bounce" style={{ animationDelay: "0ms" }} />
                       <span className="w-3 h-3 rounded-full bg-accent-indigo animate-bounce" style={{ animationDelay: "150ms" }} />
                       <span className="w-3 h-3 rounded-full bg-accent-violet animate-bounce" style={{ animationDelay: "300ms" }} />
                     </div>
                     <span className="text-white/60 tracking-widest uppercase text-sm font-semibold animate-pulse">Analyzing response...</span>
                   </motion.div>
                 ) : (
                   <motion.div key="recording" className="w-full flex flex-col items-center">
                     <AudioWaveform isListening={isRecording} />
                     
                     <div className="my-8 lg:my-10 flex justify-center">
                       <div className="min-w-[44px] min-h-[44px] flex items-center justify-center">
                          <RecordButton isRecording={isRecording} onClick={toggleRecording} />
                       </div>
                     </div>

                     <div className="text-center font-mono text-2xl lg:text-3xl font-light text-white tracking-widest mb-4">
                       {formatTime(elapsedMs)}
                     </div>

                     <div className="h-6 overflow-hidden flex justify-center w-full">
                       <AnimatePresence mode="wait">
                         {isRecording ? (
                           <motion.div key="listening" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-accent-cyan font-medium text-xs lg:text-sm tracking-widest uppercase flex items-center gap-2">
                             <span className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse" /> Listening
                           </motion.div>
                         ) : audioUrl ? (
                           <motion.div key="ready" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-emerald-400 font-medium text-xs lg:text-sm tracking-widest uppercase flex items-center gap-2">
                             <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Track Ready
                           </motion.div>
                         ) : (
                           <motion.div key="standby" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-white/40 font-medium text-xs lg:text-sm tracking-widest uppercase">
                             Awaiting Input
                           </motion.div>
                         )}
                       </AnimatePresence>
                     </div>
                     
                     {/* Controls */}
                     <AnimatePresence>
                       {audioUrl && !isRecording && (
                         <motion.div 
                           initial={{ opacity: 0, scale: 0.95 }} 
                           animate={{ opacity: 1, scale: 1 }}
                           exit={{ opacity: 0, scale: 0.95 }}
                           className="mt-8 lg:mt-12 w-full flex flex-col gap-3"
                         >
                           <audio controls src={audioUrl} className="w-full opacity-50 hover:opacity-100 transition-opacity [&::-webkit-media-controls-panel]:bg-white/10 [&::-webkit-media-controls-current-time-display]:text-white [&::-webkit-media-controls-time-remaining-display]:text-white mb-2" />
                           <button
                             onClick={handleSubmitAnswer}
                             className="w-full py-4 rounded-xl font-bold text-[#080B14] bg-accent-cyan hover:bg-accent-cyan/90 transition-colors flex justify-center items-center gap-2 min-h-[44px]"
                           >
                             Submit Response <ChevronRight size={18} />
                           </button>
                           <button onClick={() => setAudioUrl(null)} className="py-3 text-sm text-white/40 hover:text-white transition-colors min-h-[44px]">Discard & Retake</button>
                         </motion.div>
                       )}
                     </AnimatePresence>
                   </motion.div>
                 )}
               </AnimatePresence>
            </div>
         </div>
      </div>

      {/* Progress Chips - Horizontal scrollable on mobile */}
      <div className="absolute bottom-4 sm:bottom-6 left-0 right-0 w-full z-20 flex justify-center">
         <div className="flex items-center gap-2 px-6 overflow-x-auto whitespace-nowrap scrollbar-hide w-full max-w-full lg:justify-center" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
           {Array.from({ length: Math.max(answeredCount + 1, totalQEst) }).map((_, i) => (
              <div 
                key={i} 
                className={cn(
                  "h-1.5 rounded-full transition-all duration-500 shrink-0",
                  i < answeredCount ? "w-8 bg-emerald-500" : i === answeredCount ? "w-12 bg-accent-cyan shadow-[0_0_10px_rgba(6,182,212,0.6)]" : "w-4 bg-white/10"
                )}
              />
           ))}
         </div>
      </div>
    </motion.div>
  );
}