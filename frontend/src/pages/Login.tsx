import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";

// ✅ Use env variable — set VITE_BACKEND_URL in .env
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5190";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const isValidEmail = (email: string) =>
    /@(gmail\.com|outlook\.com|icloud\.com)$/.test(email);

  const isValidPassword = (password: string) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isValidEmail(form.email)) {
      alert("Only gmail / outlook / icloud allowed");
      return;
    }

    if (!isValidPassword(form.password)) {
      alert("Password must be 8+ chars with upper, lower, and a number");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Login failed");
        return;
      }

      localStorage.setItem("token", data.token);

      // ✅ Smart redirect — go back to where user was trying to go
      const redirect = localStorage.getItem("redirectAfterLogin");
      if (redirect) {
        localStorage.removeItem("redirectAfterLogin");
        window.location.href = redirect;
      } else {
        window.location.href = "/dashboard";
      }
    } catch (err) {
      console.error(err);
      alert("Server error — is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container flex items-center justify-center min-h-screen">
      <Card className="glass p-8 w-full max-w-md">
        <h2 className="text-xl font-semibold mb-6">Login</h2>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <input
            type="email"
            required
            placeholder="Email"
            className="p-3 rounded-md border border-white/10 bg-background"
            onChange={(e) => setForm({ ...form, email: e.target.value.trim() })}
          />

          <input
            type="password"
            required
            placeholder="Password"
            className="p-3 rounded-md border border-white/10 bg-background"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          <Button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </Button>
        </form>

        <Button
          className="mt-4 w-full flex gap-2 justify-center"
          variant="outline"
          onClick={() => {
            window.location.href = `${BACKEND_URL}/api/auth/google`;
          }}
        >
          Continue with Google
        </Button>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link to="/signup" className="underline">
            Sign up
          </Link>
        </p>
      </Card>
    </div>
  );
}