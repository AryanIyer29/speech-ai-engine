import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";

// ✅ Use env variable — set VITE_BACKEND_URL in .env
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5190";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Name is required");
      return;
    }

    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(form.password)) {
      alert("Password must be 8+ chars with upper, lower, and a number");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${BACKEND_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Signup failed");
        return;
      }

      // ✅ Store token immediately after signup — user is logged in
      localStorage.setItem("token", data.token);
      window.location.href = "/dashboard";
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
        <h2 className="text-xl font-semibold mb-6">Create Account</h2>

        <form onSubmit={handleSignup} className="flex flex-col gap-4">
          <input
            required
            placeholder="Full Name"
            className="p-3 rounded-md border border-white/10 bg-background"
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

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
            placeholder="Password (8+ chars, upper, lower, number)"
            className="p-3 rounded-md border border-white/10 bg-background"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          <Button type="submit" variant="premium" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="underline">
            Login
          </Link>
        </p>
      </Card>
    </div>
  );
}