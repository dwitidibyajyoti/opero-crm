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

const OPEN_COLORS = [
  "#38bdf8", // Sky blue
  "#818cf8", // Indigo
  "#c084fc", // Purple
  "#fb7185", // Rose/Pink
  "#f59e0b", // Amber
  "#fb923c", // Orange
  "#2dd4bf", // Teal
  "#a7f3d0", // Light emerald/mint
];

interface StageDistributionChartProps {
  data: StageDistributionItem[];
  loading: boolean;
}

function renderCustomLabel({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}: any) {
  if (percent < 0.08) return null;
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
      fontSize={10}
      fontWeight={600}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
}

export function StageDistributionChart({ data, loading }: StageDistributionChartProps) {
  // 1. Assign colors stably to all stages (including 0 counts) in order, so colors remain
  // absolutely consistent for each stage even if a stage's deal count fluctuates to/from 0.
  let openColorIndex = 0;
  const coloredData = data.map((d) => {
    let color = "";
    if (d.category === "WON") {
      color = "#34d399"; // Emerald-400 for Won
    } else if (d.category === "LOST") {
      color = "#f87171"; // Red-400 for Lost
    } else {
      color = OPEN_COLORS[openColorIndex % OPEN_COLORS.length];
      openColorIndex++;
    }

    return {
      name: d.stage,
      value: d.count,
      color,
    };
  });

  // 2. Filter out stages with 0 deals only for the visual representation in the pie chart
  const chartData = coloredData.filter((d) => d.value > 0);

  return (
    <div className="h-full rounded-2xl border border-border bg-card/80 p-4 shadow-glow backdrop-blur sm:p-6">
      <div className="mb-4 sm:mb-6">
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground sm:text-xs">
          Pipeline
        </p>
        <h3 className="mt-1 text-sm font-semibold sm:text-base">Deal Stage Distribution</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Breakdown of deals by current stage
        </p>
      </div>

      {loading ? (
        <div className="flex h-[180px] animate-pulse items-center justify-center sm:h-[220px]">
          <div className="h-32 w-32 rounded-full bg-muted" />
        </div>
      ) : chartData.length === 0 ? (
        <div className="flex h-[180px] items-center justify-center text-sm text-muted-foreground sm:h-[220px]">
          No deals in this period
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="42%"
              outerRadius={70}
              innerRadius={34}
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
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "12px",
                fontSize: "12px",
                color: "hsl(var(--foreground))",
              }}
              formatter={(value, name) => [value ?? 0, name]}
            />
            <Legend
              iconType="circle"
              iconSize={7}
              formatter={(value: string) => (
                <span style={{ fontSize: 10, color: "hsl(215 15% 55%)" }}>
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
