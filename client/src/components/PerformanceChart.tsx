import { Card } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface PerformanceData {
  k: number;
  ballTree: number;
  kdTree: number;
}

interface PerformanceChartProps {
  data: PerformanceData[];
  title: string;
  yAxisLabel?: string;
}

export default function PerformanceChart({ data, title, yAxisLabel = "Time (ms)" }: PerformanceChartProps) {
  return (
    <Card className="p-6" data-testid="card-performance-chart">
      <h3 className="text-xl font-semibold mb-6">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis
            dataKey="k"
            label={{ value: "k (nearest neighbors)", position: "insideBottom", offset: -5 }}
            className="text-sm"
          />
          <YAxis label={{ value: yAxisLabel, angle: -90, position: "insideLeft" }} className="text-sm" />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "6px",
            }}
          />
          <Legend />
          <Bar dataKey="ballTree" fill="hsl(var(--muted))" name="Ball Tree" />
          <Bar dataKey="kdTree" fill="hsl(var(--primary))" name="KD-Tree" />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
