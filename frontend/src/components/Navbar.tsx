import { useState, useEffect } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "./GlassCard";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/dashboard", label: "Dashboard" },
];

export function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const showAnchors = pathname === "/";
  const isLoggedIn = !!localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-center py-4 px-4 w-full pointer-events-none">
      <motion.nav
        className={cn(
          "pointer-events-auto flex items-center justify-between px-6 py-3 w-full max-w-5xl rounded-2xl glass transition-all duration-300",
          scrolled ? "py-2 bg-[#080B14]/60 shadow-[0_4px_30px_rgba(0,0,0,0.5)]" : "py-3 bg-white/[0.02]"
        )}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="flex items-center gap-6">
          <Link to="/" className="group inline-flex items-center gap-2">
            <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-accent-indigo overflow-hidden shadow-[0_0_15px_rgba(79,70,229,0.5)]">
              <span className="absolute inset-0 bg-gradient-to-tr from-accent-indigo to-accent-cyan opacity-80" />
              <span className="relative z-10 text-xs font-black text-white mix-blend-overlay">AI</span>
            </span>
            <span className="hidden sm:block text-sm font-semibold tracking-tight text-white font-display">
              Neural <span className="text-gradient">Engine</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-2 pl-4">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "relative px-3 py-1.5 text-sm font-medium transition-colors",
                    isActive ? "text-white" : "text-white/60 hover:text-white"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {isActive && (
                      <motion.div
                        layoutId="navbar-indicator"
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent-cyan rounded-full shadow-[0_0_8px_rgba(6,182,212,0.8)]"
                        initial={false}
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
            {showAnchors && (
              <>
                <a className="px-3 py-1.5 text-sm font-medium text-white/60 hover:text-white transition-colors" href="#features">
                  Features
                </a>
                <a className="px-3 py-1.5 text-sm font-medium text-white/60 hover:text-white transition-colors" href="#how-it-works">
                  How it works
                </a>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {isLoggedIn ? (
            <>
              <Link
                to="/setup"
                className="hidden sm:flex items-center justify-center px-4 py-1.5 text-sm font-medium text-white bg-white/5 rounded-full border border-white/10 hover:bg-white/10 hover:border-accent-cyan/50 hover:shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all"
              >
                Launch Interview
              </Link>
              <button
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white/60 hover:text-red-400 transition-colors"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:block">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-1.5 text-sm font-medium text-white/60 hover:text-white transition-colors"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="px-4 py-1.5 text-sm font-medium text-white bg-accent-indigo rounded-full shadow-[0_0_15px_rgba(79,70,229,0.4)] hover:bg-accent-indigo/90 hover:scale-105 transition-all"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </motion.nav>
    </div>
  );
}