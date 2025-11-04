import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  trend?: "positive" | "neutral" | "negative";
}

export default function MetricCard({ title, value, subtitle, icon: Icon, trend = "neutral" }: MetricCardProps) {
  const trendColors = {
    positive: "text-green-600 dark:text-green-400",
    neutral: "text-foreground",
    negative: "text-destructive",
  };

  return (
    <Card className="p-6 hover-elevate" data-testid={`card-metric-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        <Icon className="w-5 h-5 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className={`text-3xl font-bold font-mono ${trendColors[trend]}`} data-testid="text-metric-value">
          {value}
        </p>
        {subtitle && (
          <p className="text-sm text-muted-foreground" data-testid="text-metric-subtitle">
            {subtitle}
          </p>
        )}
      </div>
    </Card>
  );
}
