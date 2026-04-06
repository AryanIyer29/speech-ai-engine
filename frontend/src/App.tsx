import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import { Navbar } from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute"; // ✅ ADD THIS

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
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
      >
        <React.Suspense fallback={<LoadingShell />}>
          <Routes location={location}>
            {/* 🌐 PUBLIC ROUTES */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* 🔐 PROTECTED ROUTES */}
            <Route
              path="/setup"
              element={
                <ProtectedRoute>
                  <InterviewSetup />
                </ProtectedRoute>
              }
            />

            <Route
              path="/interview/:id"
              element={
                <ProtectedRoute>
                  <InterviewPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/report/:id"
              element={
                <ProtectedRoute>
                  <ReportPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </React.Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

function LayoutWrapper() {
  const location = useLocation();

  // ❌ Hide navbar on auth pages
  const hideNavbar =
    location.pathname === "/login" || location.pathname === "/signup";

  // 🔥 HANDLE GOOGLE TOKEN
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      localStorage.setItem("token", token);

      // ✅ Redirect to dashboard after login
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
    <BrowserRouter>
      <LayoutWrapper />
    </BrowserRouter>
  );
}