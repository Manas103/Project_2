import { Card } from "@/components/ui/card";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface AdvancedBenchmarksProps {
  memoryData: Array<{ size: number; ballTree: number; kdTree: number }>;
  distributionData: Array<{ region: string; dense: number; sparse: number }>;
  buildTime: number;
  avgLatencyKdTree: number;
  avgLatencyBallTree: number;
  performanceData: Array<{ k: number; ballTree: number; kdTree: number }>;
  datasetSize?: number;
}

export default function AdvancedBenchmarks({ 
  memoryData, 
  distributionData,
  buildTime,
  avgLatencyKdTree,
  avgLatencyBallTree,
  performanceData,
  datasetSize
}: AdvancedBenchmarksProps) {
  const isKdTreeFaster = avgLatencyKdTree < avgLatencyBallTree;
  const fasterLatency = isKdTreeFaster ? avgLatencyKdTree : avgLatencyBallTree;
  const slowerLatency = isKdTreeFaster ? avgLatencyBallTree : avgLatencyKdTree;
  const speedup = slowerLatency / fasterLatency;
  
  const allKdTreeTimes = performanceData.map(d => d.kdTree);
  const worstCaseLatency = Math.max(...allKdTreeTimes);
  const bestCaseLatency = Math.min(...allKdTreeTimes);
  
  const worstCaseK = performanceData.find(d => d.kdTree === worstCaseLatency)?.k || 50;
  const bestCaseK = performanceData.find(d => d.kdTree === bestCaseLatency)?.k || 1;
  
  const timeDifference = Math.abs(avgLatencyBallTree - avgLatencyKdTree);
  const breakEvenQueries = timeDifference > 0 
    ? Math.ceil(buildTime / timeDifference) 
    : 1;
  return (
    <section className="space-y-8" data-testid="section-advanced-benchmarks">
      <div>
        <h2 className="text-3xl font-bold mb-2">Advanced Analysis</h2>
        <p className="text-muted-foreground">
          Deep dive into memory usage, scalability, and query distribution effects
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6" data-testid="card-memory-chart">
          <h3 className="text-xl font-semibold mb-6">Memory Footprint vs Dataset Size</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={memoryData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="size"
                label={{ value: "Dataset Size (thousands)", position: "insideBottom", offset: -5 }}
                className="text-sm"
              />
              <YAxis
                label={{ value: "Memory (MB)", angle: -90, position: "insideLeft" }}
                className="text-sm"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px",
                }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="ballTree"
                stroke="hsl(var(--muted-foreground))"
                fill="hsl(var(--muted))"
                name="Ball Tree"
              />
              <Area
                type="monotone"
                dataKey="kdTree"
                stroke="hsl(var(--primary))"
                fill="hsl(var(--primary) / 0.2)"
                name="KD-Tree"
              />
            </AreaChart>
          </ResponsiveContainer>
          <p className="text-sm text-muted-foreground mt-4">
            Both algorithms require O(N) space: KD-Tree and Ball Tree for their tree structures. Both have overhead for tree nodes.
          </p>
        </Card>

        <Card className="p-6" data-testid="card-distribution-chart">
          <h3 className="text-xl font-semibold mb-6">Query Performance by Region Density</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={distributionData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="region"
                className="text-sm"
              />
              <YAxis
                label={{ value: "Avg Time (ms)", angle: -90, position: "insideLeft" }}
                className="text-sm"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="dense"
                stroke="hsl(var(--chart-1))"
                strokeWidth={2}
                name="Dense Regions"
                dot={{ fill: "hsl(var(--chart-1))" }}
              />
              <Line
                type="monotone"
                dataKey="sparse"
                stroke="hsl(var(--chart-3))"
                strokeWidth={2}
                name="Sparse Regions"
                dot={{ fill: "hsl(var(--chart-3))" }}
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-sm text-muted-foreground mt-4">
            Both KD-Tree and Ball Tree performance varies with spatial distribution.
          </p>
        </Card>
      </div>

      <Card className="p-8">
        <h3 className="text-xl font-semibold mb-6">Stress Test Results</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Queries Tested</div>
            <div className="text-3xl font-bold font-mono">{performanceData.length * 100}</div>
            <div className="text-xs text-muted-foreground">100 queries per k value</div>
          </div>
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Worst-Case Latency</div>
            <div className="text-3xl font-bold font-mono">{worstCaseLatency.toFixed(2)}ms</div>
            <div className="text-xs text-muted-foreground">KD-Tree at k={worstCaseK}</div>
          </div>
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Best-Case Latency</div>
            <div className="text-3xl font-bold font-mono">{bestCaseLatency.toFixed(2)}ms</div>
            <div className="text-xs text-muted-foreground">KD-Tree at k={bestCaseK}</div>
          </div>
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Speedup Factor</div>
            <div className="text-3xl font-bold font-mono text-primary">{speedup.toFixed(1)}x</div>
            <div className="text-xs text-muted-foreground">KD-Tree vs Ball Tree</div>
          </div>
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Ball Tree Build Time</h3>
          <div className="space-y-4">
            <div className="pt-4">
              <div className="flex justify-between items-center">
                <span className="font-semibold">Total Build Time</span>
                <span className="font-mono font-bold text-lg">{buildTime.toFixed(2)}ms</span>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                One-time cost to build the spatial index{datasetSize ? ` for ${datasetSize.toLocaleString()} points` : ""}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Trade-off Analysis</h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-sm mb-2 text-primary">
                ✓ {isKdTreeFaster ? 'KD-Tree' : 'Ball Tree'} Advantages
              </h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• {speedup.toFixed(1)}x faster queries on average</li>
                <li>• Scales well to millions of points</li>
                <li>• Efficient for repeated queries</li>
                <li>• O(log N + k) average case complexity</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-2 text-muted-foreground">
                {!isKdTreeFaster ? 'KD-Tree' : 'Ball Tree'} Advantages
              </h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {isKdTreeFaster ? (
                  <>
                    <li>• Works well with metric distances</li>
                    <li>• Good for high-dimensional data</li>
                    <li>• Balanced performance characteristics</li>
                    <li>• Efficient pruning strategies</li>
                  </>
                ) : (
                  <>
                    <li>• Uses 3D unit-sphere coordinates</li>
                    <li>• Best-first search with priority queue</li>
                    <li>• Efficient for low-dimensional spatial data</li>
                    <li>• Well-established implementation patterns</li>
                  </>
                )}
              </ul>
            </div>
            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                <strong>Recommendation:</strong> {isKdTreeFaster 
                  ? `KD-Tree performs ${speedup.toFixed(1)}x faster on average (${avgLatencyKdTree.toFixed(2)}ms vs ${avgLatencyBallTree.toFixed(2)}ms). Use KD-Tree for query-intensive applications.`
                  : `Ball Tree performs ${speedup.toFixed(1)}x faster on average (${avgLatencyBallTree.toFixed(2)}ms vs ${avgLatencyKdTree.toFixed(2)}ms). Use Ball Tree for query-intensive applications.`}
                {timeDifference > 0 && ` The build time overhead (${buildTime.toFixed(0)}ms) is amortized over ${breakEvenQueries} queries.`}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}
