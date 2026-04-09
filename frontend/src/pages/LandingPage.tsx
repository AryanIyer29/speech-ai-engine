import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { GlassCard } from "@/components/GlassCard";
import { AuroraBackground } from "@/components/AuroraBackground";
import { PageTransition } from "@/components/PageTransition";
import { Mic, Brain, BarChart, ShieldCheck } from "lucide-react";
import React from "react";

export default function LandingPage() {
  const navigate = useNavigate();

  const handleProtectedNavigation = (path: string) => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    } else {
      navigate(path);
    }
  };

  return (
    <PageTransition>
      <AuroraBackground>
        <main className="flex-1 flex flex-col items-center">
          {/* ================= HERO ================= */}
          <section className="relative w-full min-h-[90vh] flex flex-col items-center justify-center pt-20 px-4">
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none perspective-[1200px] overflow-hidden">
               <motion.div 
                 className="w-[800px] h-[500px] rounded-3xl border border-white/[0.08] bg-neural-950/80 backdrop-blur-2xl shadow-[0_0_80px_rgba(79,70,229,0.2)] flex flex-col overflow-hidden"
                 initial={{ rotateX: 20, rotateY: 0, translateZ: -200, opacity: 0 }}
                 animate={{ opacity: 0.4, rotateX: 10, rotateY: -5, translateZ: -100 }}
                 transition={{ duration: 2, ease: "easeOut" }}
                 style={{ transformStyle: 'preserve-3d' }}
               >
                  <div className="h-12 border-b border-white/[0.08] flex items-center px-4 gap-2 bg-white/[0.02]">
                    <div className="w-3 h-3 rounded-full bg-red-500/50" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/50" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
                  </div>
                  <div className="flex-1 flex p-6 gap-6">
                    <div className="flex-[3] rounded-xl border border-white/[0.05] bg-white/[0.02] p-4 flex flex-col gap-4">
                      <div className="h-8 w-1/3 bg-white/[0.05] rounded-md" />
                      <div className="h-4 w-full bg-white/[0.03] rounded-md" />
                      <div className="h-4 w-5/6 bg-white/[0.03] rounded-md" />
                    </div>
                    <div className="flex-[2] rounded-xl border border-white/[0.05] bg-white/[0.02] flex items-center justify-center">
                      <div className="w-24 h-24 rounded-full border-[8px] border-accent-cyan/20" />
                    </div>
                  </div>
               </motion.div>
            </div>

            <div className="relative z-10 flex flex-col items-center text-center max-w-4xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent-indigo/30 bg-accent-indigo/10 text-accent-indigo mb-6 text-sm font-medium"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-cyan opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-cyan"></span>
                </span>
                Neural Engine v2.0 Live
              </motion.div>
              
              <motion.h1 
                className="text-[4rem] sm:text-[5rem] md:text-[6rem] font-black leading-[1.1] tracking-[-0.04em] font-display text-white drop-shadow-2xl"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                Ace Every <br className="hidden sm:block" />
                <span className="text-gradient">Interview.</span>
              </motion.h1>

              <motion.p 
                className="mt-6 text-lg sm:text-xl text-white/60 max-w-2xl font-body leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                Experience the next generation of interview preparation. Real-time AI analysis, 
                neural voice processing, and actionable feedback in an immersive cockpit.
              </motion.p>

              <motion.div 
                className="mt-10 flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                <button
                  onClick={() => handleProtectedNavigation("/setup")}
                  className="group relative px-8 py-4 rounded-xl font-semibold text-white overflow-hidden"
                >
                  <div className="absolute inset-0 bg-accent-indigo/20 blur-xl group-hover:bg-accent-indigo/30 transition-all duration-300" />
                  <div className="absolute inset-0 bg-gradient-to-r from-accent-indigo/80 to-accent-cyan/80 opacity-90 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute inset-0 border border-white/20 rounded-xl group-hover:border-white/40 transition-colors" />
                  <span className="relative z-10 flex items-center gap-2">
                    Start Interview
                    <Mic className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  </span>
                </button>
                
                <a 
                  href="#how-it-works"
                  className="px-8 py-4 rounded-xl font-medium text-white/80 bg-white/[0.03] border border-white/[0.08] hover:bg-white/[0.08] hover:text-white transition-all text-center flex justify-center items-center gap-2"
                >
                  See How It Works
                </a>
              </motion.div>
            </div>
          </section>

          {/* ================= MARQUEE ================= */}
          <div className="w-full relative overflow-hidden border-y border-white/[0.05] bg-neural-950/50 py-4 hidden sm:block mt-auto border-t">
            <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-neural-950 to-transparent z-10" />
            <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-neural-950 to-transparent z-10" />
            <div className="flex gap-16 animate-[slide_30s_linear_infinite] whitespace-nowrap min-w-full pl-8 items-center opacity-50">
              {Array.from({length: 4}).map((_, i) => (
                <React.Fragment key={i}>
                  <div className="flex items-center gap-2 decoration-white/20 uppercase tracking-[0.2em] font-semibold text-sm">
                    <ShieldCheck className="w-4 h-4 text-accent-cyan" /> Secure Processing
                  </div>
                  <div className="flex items-center gap-2 uppercase tracking-[0.2em] font-semibold text-sm">
                    <Brain className="w-4 h-4 text-accent-indigo" /> Neural Voice 2.0
                  </div>
                  <div className="flex items-center gap-2 uppercase tracking-[0.2em] font-semibold text-sm">
                    <BarChart className="w-4 h-4 text-accent-violet" /> Real-time Analytics
                  </div>
                </React.Fragment>
              ))}
            </div>
            <style>{`@keyframes slide { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
          </div>

          {/* ================= FEATURES GRID ================= */}
          <section id="features" className="container max-w-6xl py-32 px-4 z-10">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
                Designed for <span className="text-accent-cyan">Excellence</span>
              </h2>
              <p className="mt-4 text-white/60">The only platform built with a dark luxury neural interface.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <GlassCard className="flex flex-col p-8 gap-6 group hover:border-accent-indigo/30" glow>
                <div className="w-14 h-14 rounded-2xl bg-accent-indigo/10 flex items-center justify-center border border-accent-indigo/20 text-accent-indigo group-hover:scale-110 transition-transform duration-500">
                  <Brain size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">AI Voice Analysis</h3>
                  <p className="text-white/50 text-sm leading-relaxed">Advanced language models analyze your pacing, clarity, and keyword density in real-time, providing immediate visual feedback.</p>
                </div>
                <div className="mt-auto pt-6 border-t border-white/[0.05]">
                  <div className="text-3xl font-display font-bold text-white group-hover:text-accent-indigo transition-colors">98%</div>
                  <div className="text-xs uppercase tracking-widest text-white/40 mt-1">Accuracy</div>
                </div>
              </GlassCard>

              <GlassCard className="flex flex-col p-8 gap-6 group hover:border-accent-cyan/30" glow>
                <div className="w-14 h-14 rounded-2xl bg-accent-cyan/10 flex items-center justify-center border border-accent-cyan/20 text-accent-cyan group-hover:scale-110 transition-transform duration-500">
                  <BarChart size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Real-time Feedback</h3>
                  <p className="text-white/50 text-sm leading-relaxed">Our latency-optimized neural engine provides live scoring against industry benchmarks while you speak.</p>
                </div>
                <div className="mt-auto pt-6 border-t border-white/[0.05]">
                  <div className="text-3xl font-display font-bold text-white group-hover:text-accent-cyan transition-colors">{"<"}12ms</div>
                  <div className="text-xs uppercase tracking-widest text-white/40 mt-1">Latency</div>
                </div>
              </GlassCard>
              
              <GlassCard className="flex flex-col p-8 gap-6 group hover:border-accent-violet/30" glow>
                <div className="w-14 h-14 rounded-2xl bg-accent-violet/10 flex items-center justify-center border border-accent-violet/20 text-accent-violet group-hover:scale-110 transition-transform duration-500">
                  <ShieldCheck size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Comprehensive Report</h3>
                  <p className="text-white/50 text-sm leading-relaxed">Download a detailed PDF report breaking down your strengths and areas for improvement, complete with transcripts.</p>
                </div>
                <div className="mt-auto pt-6 border-t border-white/[0.05]">
                  <div className="text-3xl font-display font-bold text-white group-hover:text-accent-violet transition-colors">100+</div>
                  <div className="text-xs uppercase tracking-widest text-white/40 mt-1">Metrics Tracked</div>
                </div>
              </GlassCard>
            </div>
          </section>
        </main>
      </AuroraBackground>
    </PageTransition>
  );
}