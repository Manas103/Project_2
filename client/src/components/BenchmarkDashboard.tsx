import MetricCard from "./MetricCard";
import PerformanceChart from "./PerformanceChart";
import { Clock, Zap, Database, Activity } from "lucide-react";

interface BenchmarkData {
  buildTime: number;
  avgLatencyKdTree: number;
  avgLatencyBallTree: number;
  memoryUsage: number;
  throughput: number;
  performanceData: Array<{ k: number; ballTree: number; kdTree: number }>;
}

interface BenchmarkDashboardProps {
  data: BenchmarkData;
}

export default function BenchmarkDashboard({ data }: BenchmarkDashboardProps) {
  return (
    <section id="benchmarks" className="space-y-8" data-testid="section-benchmarks">
      <div>
        <h2 className="text-3xl font-bold mb-2">Performance Benchmarks</h2>
        <p className="text-muted-foreground">
          Comparing Ball Tree vs. KD-Tree spatial index on 100,000+ data points
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Ball Tree Build Time"
          value={`${data.buildTime}ms`}
          subtitle="For 100,000 points"
          icon={Clock}
          trend="neutral"
        />
        <MetricCard
          title="KD-Tree Latency"
          value={`${data.avgLatencyKdTree}ms`}
          subtitle={`vs ${data.avgLatencyBallTree}ms Ball Tree`}
          icon={Zap}
          trend="positive"
        />
        <MetricCard
          title="Memory Footprint"
          value={`${data.memoryUsage} MB`}
          subtitle="Ball Tree structure"
          icon={Database}
          trend="neutral"
        />
        <MetricCard
          title="Throughput"
          value={`${data.throughput.toLocaleString()} q/s`}
          subtitle="Queries per second"
          icon={Activity}
          trend="positive"
        />
      </div>

      <div className="grid md:grid-cols-1 gap-6">
        <PerformanceChart
          data={data.performanceData}
          title="Query Latency vs. k (Number of Neighbors)"
          yAxisLabel="Average Time (ms)"
        />
      </div>
    </section>
  );
}
