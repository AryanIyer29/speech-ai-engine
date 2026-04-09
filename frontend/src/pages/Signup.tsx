import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/GlassCard";
import { PageTransition } from "@/components/PageTransition";
import { Check, AlertCircle } from "lucide-react";
import React from "react";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5190";

const FloatingScoreCard = ({ score, category, delay }: { score: number, category: string, delay: number }) => (
  <motion.div
    initial={{ y: 20, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ delay, duration: 0.8 }}
    className="absolute glass px-4 py-3 rounded-2xl flex items-center gap-3 backdrop-blur-md border border-white/10"
  >
    <div className="w-10 h-10 rounded-full border-[3px] border-accent-cyan flex items-center justify-center text-sm font-bold text-accent-cyan">
      {score}
    </div>
    <div>
      <div className="text-xs text-white/60 uppercase tracking-wider">{category}</div>
      <div className="text-sm font-semibold text-white mt-0.5">Excellent</div>
    </div>
  </motion.div>
);

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const nameValid = form.name.trim().length > 1;
  const emailValid = form.email.length > 0 && /@(gmail\.com|outlook\.com|icloud\.com)$/.test(form.email);
  const passValid = form.password.length > 0 && /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(form.password);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!nameValid) {
      setError("Please enter a valid name.");
      return;
    }
    if (!emailValid) {
      setError("Only Gmail, Outlook, or iCloud allowed currently.");
      return;
    }
    if (!passValid) {
      setError("Password must be 8+ chars with upper, lower, and a number.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${BACKEND_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Signup failed");

      localStorage.setItem("token", data.token);
      window.location.href = "/dashboard";
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Server error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition className="min-h-screen flex text-foreground">
      <div className="hidden lg:flex w-[60%] relative flex-col items-center justify-center p-12 overflow-hidden bg-neural-950">
        <div className="noise-overlay" />
        <div className="absolute inset-0 top-0 left-0 w-full h-full bg-accent-violet opacity-10 blur-[120px] rounded-full animate-aurora" />
        <div className="absolute inset-0 top-1/3 right-0 w-3/4 h-3/4 bg-accent-cyan opacity-10 blur-[100px] rounded-full animate-aurora" style={{ animationDelay: '-5s' }} />
        
        <div className="z-10 relative">
          <h1 className="text-5xl font-display font-bold leading-tight drop-shadow-lg text-white">
            Level up your career. <br />
            <span className="text-gradient">Join Neural Engine.</span>
          </h1>
          <p className="mt-6 text-xl text-white/50 max-w-lg font-body">
            Start practicing with our advanced AI agents and gain real-time insights into your performance.
          </p>

          <div className="relative mt-20 w-80 h-40">
            <div className="absolute -top-10 -left-10 animate-float" style={{ animationDelay: '0s' }}>
              <FloatingScoreCard score={92} category="Fluency" delay={0.2} />
            </div>
            <div className="absolute top-10 right-0 animate-float" style={{ animationDelay: '-2s' }}>
              <FloatingScoreCard score={88} category="Clarity" delay={0.4} />
            </div>
            <div className="absolute -bottom-10 left-10 animate-float" style={{ animationDelay: '-4s' }}>
              <FloatingScoreCard score={96} category="Pacing" delay={0.6} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 w-full flex items-center justify-center p-6 bg-neural-900 border-l border-white/[0.05]">
         <GlassCard className="w-full max-w-md p-10 bg-white/[0.02] shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
           <div className="mb-10 text-center">
             <Link to="/" className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-accent-violet/20 border border-accent-violet/30 text-accent-violet mb-6 shadow-[0_0_20px_rgba(124,58,237,0.2)]">
                <span className="font-black text-white">AI</span>
             </Link>
             <h2 className="text-3xl font-display font-semibold text-white">Create Account</h2>
             <p className="text-white/50 mt-2">Initialize your neural profile</p>
           </div>

           <form onSubmit={handleSignup} className="flex flex-col gap-5">
              <AnimatePresence>
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: 'auto' }} 
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <div className="px-4 py-3 mb-2 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-sm flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                      {error}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="relative group">
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  className="w-full p-4 rounded-xl border border-white/10 bg-neural-950/50 text-white placeholder-white/30 shadow-[inset_4px_4px_10px_rgba(0,0,0,0.4),inset_0_0_0_1px_rgba(255,255,255,0.02)] focus:outline-none focus:border-accent-cyan/60 focus:ring-1 focus:ring-accent-cyan/60 transition-all font-body pr-12"
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                {nameValid && <Check className="absolute right-4 top-4 text-emerald-400 w-5 h-5 pointer-events-none" />}
              </div>

              <div className="relative group">
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  className="w-full p-4 rounded-xl border border-white/10 bg-neural-950/50 text-white placeholder-white/30 shadow-[inset_4px_4px_10px_rgba(0,0,0,0.4),inset_0_0_0_1px_rgba(255,255,255,0.02)] focus:outline-none focus:border-accent-cyan/60 focus:ring-1 focus:ring-accent-cyan/60 transition-all font-body pr-12"
                  onChange={(e) => setForm({ ...form, email: e.target.value.trim() })}
                />
                {emailValid && <Check className="absolute right-4 top-4 text-emerald-400 w-5 h-5 pointer-events-none" />}
              </div>

              <div className="relative group">
                <input
                  type="password"
                  required
                  placeholder="Password"
                  className="w-full p-4 rounded-xl border border-white/10 bg-neural-950/50 text-white placeholder-white/30 shadow-[inset_4px_4px_10px_rgba(0,0,0,0.4),inset_0_0_0_1px_rgba(255,255,255,0.02)] focus:outline-none focus:border-accent-cyan/60 focus:ring-1 focus:ring-accent-cyan/60 transition-all font-body pr-12"
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                {passValid && <Check className="absolute right-4 top-4 text-emerald-400 w-5 h-5 pointer-events-none" />}
              </div>

              <motion.button 
                type="submit" 
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full mt-2 p-4 rounded-xl font-semibold text-white bg-accent-violet shadow-[0_0_20px_rgba(124,58,237,0.4)] disabled:opacity-50 disabled:pointer-events-none transition-all flex justify-center items-center gap-2"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : "Join Neural Engine"}
              </motion.button>
           </form>

           <div className="mt-8 flex items-center gap-4 before:h-[1px] before:flex-1 before:bg-white/[0.08] after:h-[1px] after:flex-1 after:bg-white/[0.08]">
             <span className="text-white/30 text-xs font-semibold uppercase tracking-widest">or</span>
           </div>

           <button
              type="button"
              className="mt-8 w-full flex items-center justify-center gap-3 p-4 rounded-xl border border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.05] transition-colors"
              onClick={() => { window.location.href = `${BACKEND_URL}/api/auth/google`; }}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span className="text-sm font-medium text-white/80">Continue with Google</span>
            </button>

           <div className="mt-8 text-center">
             <span className="text-white/40 text-sm">Already have an account? </span>
             <Link to="/login" className="text-accent-violet tracking-wide font-medium hover:underline text-sm ml-1">
               Sign in
             </Link>
           </div>
         </GlassCard>
      </div>
    </PageTransition>
  );
}