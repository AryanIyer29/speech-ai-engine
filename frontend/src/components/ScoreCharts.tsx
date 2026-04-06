import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type ScoreChartsProps = {
  data: { name: string; value: number }[];
  className?: string;
};

function ScoreTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value?: number }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const value = typeof payload[0]?.value === "number" ? payload[0].value : 0;
  return (
    <div className="glass rounded-lg px-3 py-2 text-xs shadow-glow">
      <div className="font-medium">{label}</div>
      <div className="text-muted-foreground">{value} / 100</div>
    </div>
  );
}

export function ScoreCharts({ data, className }: ScoreChartsProps) {
  const colors = ["#2563EB", "#A855F7", "#10B981", "#60A5FA"];

  return (
    <Card className={cn("glass", className)}>
      <CardHeader>
        <CardTitle>Score breakdown</CardTitle>
      </CardHeader>
      <CardContent className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: 0, right: 12, top: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} interval={0} tickMargin={10} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} width={28} />
            <Tooltip content={<ScoreTooltip />} />
            <Bar dataKey="value" radius={[8, 8, 8, 8]}>
              {data.map((_, idx) => (
                <Cell key={idx} fill={colors[idx % colors.length]} opacity={0.9} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

