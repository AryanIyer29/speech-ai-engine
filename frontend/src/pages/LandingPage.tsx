import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

import { FeatureCards } from "@/components/FeatureCards";
import { HeroSection } from "@/components/HeroSection";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function LandingPage() {
  const navigate = useNavigate();

  // 🔐 Auth Guard Function
  const handleProtectedNavigation = (path: string) => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first");
      navigate("/login");
    } else {
      navigate(path);
    }
  };

  return (
    <>
      <Seo
        title="AI Interview Simulator — Mock Interview AI for modern prep"
        description="AI Interview Practice with a premium mock interview experience. Record answers and get an instant analysis report (ML scoring coming soon)."
        canonicalPath="/"
        keywords={[
          "AI Interview Practice",
          "Mock Interview AI",
          "Interview Preparation Tool",
          "AI Interview Simulator",
        ]}
        schema={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "AI Interview Simulator",
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          description:
            "Practice mock interviews, record answers, and receive an analysis report.",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />

      <main>
        <HeroSection />
        <FeatureCards />

        {/* ================= HOW IT WORKS ================= */}
        <section id="how-it-works" className="container py-14 sm:py-18">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                How it works
              </h2>
              <p className="mt-3 max-w-xl text-pretty text-muted-foreground">
                A clean workflow designed for practice.
              </p>

              <div className="mt-6 flex gap-3">
                {/* 🔐 Protected */}
                <Button
                  variant="premium"
                  onClick={() => handleProtectedNavigation("/setup")}
                >
                  Start Mock Interview
                </Button>

                {/* 🔐 Protected */}
                <Button
                  variant="outline"
                  onClick={() => handleProtectedNavigation("/dashboard")}
                >
                  View Dashboard
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { step: "01", title: "Choose a role", desc: "Select job role." },
                { step: "02", title: "Record answers", desc: "Record responses." },
                { step: "03", title: "Get a report", desc: "View analysis." },
                { step: "04", title: "Track sessions", desc: "Dashboard history." },
              ].map((s, idx) => (
                <motion.div
                  key={s.step}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                >
                  <Card className="glass p-5">
                    <div className="text-xs text-muted-foreground">
                      {s.step}
                    </div>
                    <div className="mt-2 text-sm font-semibold">
                      {s.title}
                    </div>
                    <div className="mt-1 text-sm text-muted-foreground">
                      {s.desc}
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= TESTIMONIALS ================= */}
        <section className="container py-14 sm:py-18">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Testimonials
          </h2>

          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {[
              { quote: "Feels like a real product.", name: "A. Candidate" },
              { quote: "Amazing workflow.", name: "P. Builder" },
              { quote: "Clean and fast.", name: "D. Analyst" },
            ].map((t) => (
              <Card key={t.name} className="glass p-6">
                <p className="text-sm">“{t.quote}”</p>
                <div className="mt-4 text-xs text-muted-foreground">
                  {t.name}
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* ================= PRICING ================= */}
        <section id="pricing" className="container py-14 sm:py-18">
          <div className="rounded-2xl border border-white/10 p-8">
            <h2 className="text-2xl font-semibold sm:text-3xl">Pricing</h2>

            {/* 🔐 Protected */}
            <Button
              className="mt-4"
              variant="premium"
              onClick={() => handleProtectedNavigation("/setup")}
            >
              Get Started
            </Button>
          </div>
        </section>

        {/* ================= FOOTER ================= */}
        <footer className="border-t border-white/10 bg-background/60">
          <div className="container py-10 text-sm text-muted-foreground">
            © {new Date().getFullYear()} AI Interview Simulator
          </div>
        </footer>
      </main>
    </>
  );
}