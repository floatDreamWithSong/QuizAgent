"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

export type TimeRange = "today" | "7days" | "30days";

interface TokenChartProps {
  timeRange: TimeRange;
}

// Mock数据生成函数
const generateMockData = (range: TimeRange) => {
  const now = new Date();
  const data: { date: string; tokens: number }[] = [];

  let days = 1;
  let interval = "hour";
  if (range === "7days") {
    days = 7;
    interval = "day";
  } else if (range === "30days") {
    days = 30;
    interval = "day";
  }

  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    if (interval === "hour") {
      date.setHours(date.getHours() - i);
      data.push({
        date: date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
        tokens: Math.floor(Math.random() * 5000) + 1000,
      });
    } else {
      date.setDate(date.getDate() - i);
      data.push({
        date: date.toLocaleDateString("zh-CN", { month: "short", day: "numeric" }),
        tokens: Math.floor(Math.random() * 10000) + 2000,
      });
    }
  }

  return data;
};

const chartConfig = {
  tokens: {
    label: "Token消耗",
    theme: {
      light: "hsl(var(--chart-1))",
      dark: "hsl(var(--chart-1))",
    },
  },
} satisfies ChartConfig;

export default function TokenChart({ timeRange }: TokenChartProps) {
  const data = generateMockData(timeRange);

  return (
    <ChartContainer config={chartConfig} className="h-[300px] w-full">
      <LineChart
        data={data}
        margin={{
          top: 5,
          right: 10,
          left: 10,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          className="text-xs"
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          className="text-xs"
          tickFormatter={(value) => `${(value / 1000).toFixed(1)}k`}
        />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="line" />}
        />
        <Line
          dataKey="tokens"
          type="monotone"
          strokeWidth={3}
          dot={false}
        />
      </LineChart>
    </ChartContainer>
  );
}

