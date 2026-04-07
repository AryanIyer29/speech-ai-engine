import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { LogOut, Moon, Sun } from "lucide-react";

import { useTheme } from "@/context/theme";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems: { to: string; label: string }[] = [
  { to: "/", label: "Home" },
  { to: "/dashboard", label: "Dashboard" },
];

export function Navbar() {
  const { resolvedTheme, toggle } = useTheme();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const showAnchors = pathname === "/";
  const isLoggedIn = !!localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-background/60 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/" className="group inline-flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 via-fuchsia-600 to-emerald-500 shadow-glow">
              <span className="text-sm font-black text-white">AI</span>
            </span>
            <span className="hidden sm:block text-sm font-semibold tracking-tight">
              Interview <span className="text-gradient">Simulator</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 pl-6">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors",
                    isActive && "text-foreground bg-accent/60"
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            {showAnchors && (
              <>
                <a className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors" href="#features">
                  Features
                </a>
                <a className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors" href="#how-it-works">
                  How it works
                </a>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
            {resolvedTheme === "dark" ? <Sun /> : <Moon />}
          </Button>

          {isLoggedIn ? (
            <>
              <Button asChild variant="outline" className="hidden sm:inline-flex">
                <Link to="/setup">Start Interview</Link>
              </Button>
              <Button
                variant="ghost"
                className="hidden sm:inline-flex gap-2 text-muted-foreground hover:text-foreground"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="outline" className="hidden sm:inline-flex">
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild variant="premium">
                <Link to="/signup">Get Started</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}