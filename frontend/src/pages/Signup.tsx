import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Signup() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    await fetch("http://localhost:5190/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(form)
    });

    alert("Signup successful");
  };

  return (
    <div className="container flex items-center justify-center min-h-screen">
      <Card className="glass p-8 w-full max-w-md">
        <h2 className="text-xl font-semibold mb-6">Create Account</h2>

        <form onSubmit={handleSignup} className="flex flex-col gap-4">
          <input
            className="p-3 rounded-md bg-background border border-white/10"
            placeholder="Name"
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <input
            className="p-3 rounded-md bg-background border border-white/10"
            placeholder="Email"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />

          <input
            type="password"
            className="p-3 rounded-md bg-background border border-white/10"
            placeholder="Password"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          <Button type="submit" variant="premium">
            Signup
          </Button>
        </form>
      </Card>
    </div>
  );
}