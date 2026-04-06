import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function HeroSection() {
  const navigate = useNavigate();

  // 🔐 Smart Auth Navigation
  const handleProtectedNavigation = (path: string) => {
    const token = localStorage.getItem("token");

    if (!token) {
      // ✅ Save intended route (VERY IMPORTANT)
      localStorage.setItem("redirectAfterLogin", path);
      navigate("/login");
    } else {
      navigate(path);
    }
  };

  // 🎯 Demo should NOT require login
  const handleDemo = () => {
    navigate("/setup"); // or create demo mode later
  };

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-mesh-light dark:bg-mesh-dark" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/0 via-background/40 to-background" />

      <div className="container py-16 sm:py-20 md:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/40 px-3 py-1 text-xs text-muted-foreground backdrop-blur-xl dark:bg-white/5"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Interview Practice, reimagined
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="mt-6 text-4xl font-semibold sm:text-5xl"
            >
              A premium{" "}
              <span className="text-gradient">
                AI Interview Simulator
              </span>{" "}
              for modern interview prep
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="mt-4 max-w-xl text-muted-foreground sm:text-lg"
            >
              Practice mock interviews with realistic prompts, record your
              answers, and get instant analysis reports.
            </motion.p>

            {/* 🔥 UPDATED BUTTON LOGIC */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="mt-8 flex flex-col gap-3 sm:flex-row"
            >
              <Button
                variant="premium"
                size="lg"
                onClick={() => handleProtectedNavigation("/setup")}
              >
                Start Mock Interview <ArrowRight />
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={handleDemo}
              >
                Try Demo
              </Button>
            </motion.div>
          </div>

          {/* RIGHT CARD (UNCHANGED) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <Card className="glass p-6 shadow-glow">
              <div className="flex justify-between">
                <div className="text-sm font-semibold">
                  Live Demo Preview
                </div>
                <div className="text-xs text-muted-foreground">
                  MVP
                </div>
              </div>

              <div className="mt-5 grid gap-4">
                <div className="rounded-lg border border-white/10 p-4">
                  <div className="text-xs text-muted-foreground">
                    Question
                  </div>
                  <div className="mt-1 text-sm font-medium">
                    “Tell me about yourself.”
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}