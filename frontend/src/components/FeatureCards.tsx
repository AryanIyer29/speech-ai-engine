import { motion } from "framer-motion";
import { BrainCircuit, Gauge, LineChart, Shield, Sparkles, Video } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: Sparkles,
    title: "Realistic interview flow",
    desc: "A focused UI that feels like a real interviewer. Questions, timer, and structured answers.",
  },
  {
    icon: Video,
    title: "Camera + mic capture",
    desc: "Record answers with preview. Future-ready for behavior and speech analysis.",
  },
  {
    icon: LineChart,
    title: "Instant analysis report",
    desc: "Placeholder metrics and charts today — ML scoring and insights integrate later.",
  },
  {
    icon: Gauge,
    title: "Fast, responsive, SEO-ready",
    desc: "Code-split routes, semantic HTML, meta + OpenGraph tags, and smooth transitions.",
  },
  {
    icon: Shield,
    title: "Privacy-first MVP",
    desc: "Local-first sessions. Clear UX for future consent and secure uploads.",
  },
  {
    icon: BrainCircuit,
    title: "Built for AI upgrades",
    desc: "Clean API scaffold so models can plug in without UI rewrites.",
  },
];

export function FeatureCards() {
  return (
    <section id="features" className="container py-14 sm:py-18">
      <div className="flex flex-col items-start gap-2">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Designed like a modern AI startup</h2>
        <p className="max-w-2xl text-pretty text-muted-foreground">
          Minimal layout, premium typography, glassmorphism cards, gradients, and motion — optimized for usability.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, idx) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.45, delay: idx * 0.03 }}
          >
            <Card className="glass h-full">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600/20 via-fuchsia-600/15 to-emerald-500/15 border border-white/10">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <CardTitle>{f.title}</CardTitle>
                    <CardDescription>{f.desc}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent />
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

