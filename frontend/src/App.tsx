import * as React from "react";
import { AnimatePresence } from "framer-motion";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";

import { Navbar } from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { CustomCursor } from "@/components/CustomCursor";
import { ToastContainer } from "@/components/Toast";

import Login from "./pages/Login";
import Signup from "./pages/Signup";

const LandingPage = React.lazy(() => import("@/pages/LandingPage"));
const InterviewSetup = React.lazy(() => import("@/pages/InterviewSetup"));
const InterviewPage = React.lazy(() => import("@/pages/InterviewPage"));
const ReportPage = React.lazy(() => import("@/pages/ReportPage"));
const Dashboard = React.lazy(() => import("@/pages/Dashboard"));
const NotFound = React.lazy(() => import("@/pages/NotFound"));

function LoadingShell() {
  return (
    <div className="container py-12">
      <div className="glass rounded-2xl p-8">
        <div className="h-4 w-40 rounded bg-white/10" />
        <div className="mt-4 h-3 w-72 rounded bg-white/10" />
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-xl border border-white/10 bg-background/40"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* PUBLIC ROUTES */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* PROTECTED ROUTES */}
        <Route path="/setup" element={<ProtectedRoute><React.Suspense fallback={<LoadingShell />}><InterviewSetup /></React.Suspense></ProtectedRoute>} />
        <Route path="/interview/:id" element={<ProtectedRoute><React.Suspense fallback={<LoadingShell />}><InterviewPage /></React.Suspense></ProtectedRoute>} />
        <Route path="/report/:id" element={<ProtectedRoute><React.Suspense fallback={<LoadingShell />}><ReportPage /></React.Suspense></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><React.Suspense fallback={<LoadingShell />}><Dashboard /></React.Suspense></ProtectedRoute>} />

        <Route path="*" element={<React.Suspense fallback={<LoadingShell />}><NotFound /></React.Suspense>} />
      </Routes>
    </AnimatePresence>
  );
}

function LayoutWrapper() {
  const location = useLocation();

  const hideNavbar =
    location.pathname === "/login" || location.pathname === "/signup";

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      localStorage.setItem("token", token);
      window.location.href = "/dashboard";
    }
  }, []);

  return (
    <div className="min-h-dvh bg-background">
      {!hideNavbar && <Navbar />}
      <AnimatedRoutes />
    </div>
  );
}

export default function App() {
  return (
    <div className="app-root-container">
      <CustomCursor />
      <ToastContainer />
      <BrowserRouter>
        <LayoutWrapper />
      </BrowserRouter>
    </div>
  );
}