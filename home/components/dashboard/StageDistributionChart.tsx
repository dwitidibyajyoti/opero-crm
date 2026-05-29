"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { StageDistributionItem } from "@/lib/types/dashboard";

const STAGE_META: Record<
  string,
  { label: string; color: string }
> = {
  LEAD: { label: "Lead", color: "#38bdf8" },
  CONTACTED: { label: "Contacted", color: "#818cf8" },
  PROPOSAL_SENT: { label: "Proposal Sent", color: "#f59e0b" },
  WON: { label: "Won", color: "#34d399" },
  LOST: { label: "Lost", color: "#f87171" },
};

interface StageDistributionChartProps {
  data: StageDistributionItem[];
  loading: boolean;
}

// Custom label on slices showing percentage
function renderCustomLabel({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}: any) {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.6;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={11}
      fontWeight={600}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
}

export function StageDistributionChart({ data, loading }: StageDistributionChartProps) {
  const chartData = data
    .filter((d) => d.count > 0)
    .map((d) => ({
      name: STAGE_META[d.stage]?.label ?? d.stage,
      value: d.count,
      color: STAGE_META[d.stage]?.color ?? "#888",
    }));

  return (
    <div className="rounded-2xl border border-white/10 bg-card/80 p-6 shadow-glow backdrop-blur">
      <div className="mb-6">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Pipeline
        </p>
        <h3 className="mt-1 text-base font-semibold">Deal Stage Distribution</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Breakdown of deals by current stage
        </p>
      </div>

      {loading ? (
        <div className="flex h-[220px] animate-pulse items-center justify-center">
          <div className="h-36 w-36 rounded-full bg-white/10" />
        </div>
      ) : chartData.length === 0 ? (
        <div className="flex h-[220px] items-center justify-center text-sm text-muted-foreground">
          No deals in this period
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="45%"
              outerRadius={80}
              innerRadius={40}
              dataKey="value"
              labelLine={false}
              label={renderCustomLabel}
              strokeWidth={0}
            >
              {chartData.map((entry, i) => (
                <Cell key={i} fill={entry.color} opacity={0.85} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "hsl(224 39% 8%)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "12px",
                fontSize: "12px",
                color: "hsl(210 40% 98%)",
              }}
              formatter={(value, name) => [value ?? 0, name]}
            />
            <Legend
              iconType="circle"
              iconSize={8}
              formatter={(value: string) => (
                <span style={{ fontSize: 11, color: "hsl(215 20% 65%)" }}>
                  {value}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
