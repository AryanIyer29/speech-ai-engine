import * as React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Plus, Target, BarChart2, Activity, Zap, FileText } from "lucide-react";
import { Seo } from "@/components/Seo";
import { GlassCard } from "@/components/GlassCard";
import { PageTransition } from "@/components/PageTransition";
import { AuroraBackground } from "@/components/AuroraBackground";
import { useInterview } from "@/hooks/useInterview";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, YAxis } from "recharts";

const AnimatedCounter = ({ value }: { value: number }) => {
  const [count, setCount] = React.useState(0);
  
  React.useEffect(() => {
    let current = 0;
    const duration = 1500;
    const steps = 30;
    const stepTime = duration / steps;
    const inc = value / steps;
    
    if (value === 0) return;
    
    const timer = setInterval(() => {
      current += inc;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, stepTime);
    
    return () => clearInterval(timer);
  }, [value]);
  
  return <>{count}</>;
};

function ScorePill({ score }: { score: number }) {
  const tone =
    score >= 80 ? "border-emerald-500/50 text-emerald-400 bg-emerald-500/10 shadow-[0_0_10px_rgba(16,185,129,0.2)]" :
    score >= 60 ? "border-amber-500/50 text-amber-400 bg-amber-500/10 shadow-[0_0_10px_rgba(245,158,11,0.2)]" :
    "border-red-500/50 text-red-400 bg-red-500/10 shadow-[0_0_10px_rgba(239,68,68,0.2)]";
  
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-bold leading-none ${tone}`}>
      {score}
    </span>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass px-3 py-2 rounded-lg border border-white/10 shadow-lg text-sm text-white">
        <p className="font-semibold text-white/50 mb-1 text-xs">{label}</p>
        <p className="text-accent-cyan font-bold tracking-tight">Score: {payload[0].value}</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { sessions } = useInterview();

  const totalInterviews = sessions.length;
  const averageScore = sessions.length > 0 
    ? Math.round(sessions.reduce((acc, s) => acc + (s.report?.overallScore || 0), 0) / sessions.length) 
    : 0;
  
  const chartData = sessions.slice().reverse().map((s, idx) => ({
    name: `Session ${idx + 1}`,
    score: s.report?.overallScore || 0
  }));

  return (
    <PageTransition>
      <Seo title="Dashboard — AI Interview Simulator" description="View your previous mock interview sessions." canonicalPath="/dashboard" />
      <AuroraBackground>
        <main className="container max-w-6xl py-24 sm:py-32 px-4 z-10 flex-1 flex flex-col">
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.45 }}
            className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <h1 className="text-4xl font-display font-bold tracking-tight text-white drop-shadow-md">Command Center</h1>
              <p className="mt-2 text-white/50 font-body">Analytics and history of your neural engine sessions.</p>
            </div>
            <Link
              to="/setup"
              className="group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-accent-indigo shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:bg-accent-indigo/90 hover:scale-105 transition-all"
            >
              <Plus size={18} />
              New Interview
            </Link>
          </motion.div>

          <div className="mt-12 grid gap-6 md:grid-cols-4">
            <GlassCard glow className="p-6 col-span-1">
              <div className="flex items-center gap-3 text-white/50 mb-3">
                <Target size={18} className="text-accent-cyan" />
                <span className="text-sm font-medium uppercase tracking-wider">Total</span>
              </div>
              <div className="text-4xl font-display font-bold text-white drop-shadow-sm">
                <AnimatedCounter value={totalInterviews} />
              </div>
            </GlassCard>
            <GlassCard glow className="p-6 col-span-1">
              <div className="flex items-center gap-3 text-white/50 mb-3">
                <BarChart2 size={18} className="text-accent-indigo" />
                <span className="text-sm font-medium uppercase tracking-wider">Average</span>
              </div>
              <div className="text-4xl font-display font-bold text-white drop-shadow-sm">
                <AnimatedCounter value={averageScore} />%
              </div>
            </GlassCard>
            <GlassCard glow className="p-6 col-span-1">
              <div className="flex items-center gap-3 text-white/50 mb-3">
                <Zap size={18} className="text-accent-violet" />
                <span className="text-sm font-medium uppercase tracking-wider">Best Score</span>
              </div>
              <div className="text-4xl font-display font-bold text-white drop-shadow-sm">
                <AnimatedCounter value={sessions.length > 0 ? Math.max(...sessions.map(s => s.report?.overallScore || 0)) : 0} />
              </div>
            </GlassCard>
            <GlassCard glow className="p-6 col-span-1">
              <div className="flex items-center gap-3 text-white/50 mb-3">
                <Activity size={18} className="text-emerald-400" />
                <span className="text-sm font-medium uppercase tracking-wider">Streak</span>
              </div>
              <div className="text-4xl font-display font-bold text-white drop-shadow-sm">
                <AnimatedCounter value={sessions.length > 0 ? 1 : 0} />
              </div>
            </GlassCard>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3 flex-1 pb-10">
            {/* Progress Chart */}
            <GlassCard className="col-span-1 lg:col-span-2 flex flex-col p-6 min-h-[300px]">
              <div className="text-sm font-medium uppercase tracking-widest text-white/50 mb-6">Progress Trajectory</div>
              {sessions.length < 2 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-white/30 border border-dashed border-white/10 rounded-xl bg-white/[0.01]">
                  <BarChart2 className="w-8 h-8 mb-2 opacity-50" />
                  <p className="text-sm">Not enough data to display trajectory.</p>
                  <p className="text-xs mt-1">Complete at least 2 sessions.</p>
                </div>
              ) : (
                <div className="flex-1 w-full h-[250px] relative -ml-4">
                   <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" fontSize={12} tickMargin={10} axisLine={false} />
                      <YAxis stroke="rgba(255,255,255,0.2)" fontSize={12} domain={[0, 100]} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 }} />
                      <Area 
                        type="monotone" 
                        dataKey="score" 
                        stroke="#4F46E5" 
                        strokeWidth={3}
                        fillOpacity={1} 
                        fill="url(#colorScore)" 
                        animationDuration={1500}
                        dot={{ r: 4, fill: "#06B6D4", strokeWidth: 2, stroke: "#080B14" }}
                        activeDot={{ r: 6, strokeWidth: 0, fill: "#06B6D4" }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </GlassCard>

            {/* List */}
            <GlassCard className="col-span-1 flex flex-col p-0 overflow-hidden">
               <div className="p-6 pb-4 border-b border-white/[0.05]">
                 <div className="text-sm font-medium uppercase tracking-widest text-white/50">Recent Logs</div>
               </div>
               <div className="flex-1 overflow-y-auto max-h-[300px] sm:max-h-full">
                  {sessions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-8 text-center opacity-60">
                      <FileText className="w-8 h-8 mb-3" />
                      <span className="text-sm">History is empty</span>
                    </div>
                  ) : (
                    <div className="flex flex-col">
                      {sessions.map((s) => (
                        <div key={s.id} className="group p-5 border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors relative overflow-hidden">
                          <div className="flex justify-between items-start mb-2 relative z-10">
                            <div>
                               <h4 className="text-sm font-semibold text-white group-hover:text-accent-cyan transition-colors">{s.config.displayRole}</h4>
                               <div className="text-xs text-white/40 mt-1 flex items-center gap-2">
                                 {s.config.displayLevel}
                                 <span className="w-1 h-1 rounded-full bg-white/20" />
                                 {new Date(s.createdAt).toLocaleDateString()}
                               </div>
                            </div>
                            <ScorePill score={s.report?.overallScore || 0} />
                          </div>
                          <Link to={`/report/${s.id}`} className="absolute inset-0 z-0" />
                        </div>
                      ))}
                    </div>
                  )}
               </div>
            </GlassCard>
          </div>
        </main>
      </AuroraBackground>
    </PageTransition>
  );
}
