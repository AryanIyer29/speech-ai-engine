import { Link } from "react-router-dom";

import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <main className="container py-12">
      <Seo title="404 — AI Interview Simulator" description="Page not found." canonicalPath="/404" />
      <Card className="glass p-8 text-center">
        <div className="text-2xl font-semibold tracking-tight">404</div>
        <div className="mt-2 text-sm text-muted-foreground">That page doesn’t exist.</div>
        <div className="mt-6 flex justify-center gap-2">
          <Button asChild variant="premium">
            <Link to="/">Go home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/dashboard">Dashboard</Link>
          </Button>
        </div>
      </Card>
    </main>
  );
}

