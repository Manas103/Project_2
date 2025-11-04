import { loadDataset } from "./data/dataGenerator";
import { KDTree } from "./algorithms/kdTree";
import { BallTree } from "./algorithms/ballTree";

class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
    return this.seed / 4294967296;
  }

  nextRange(min: number, max: number): number {
    return min + this.next() * (max - min);
  }
}

async function runBenchmarks() {
  console.log("=".repeat(80));
  console.log("What's Near Me? - Comprehensive Benchmark Suite");
  console.log("=".repeat(80));
  console.log();

  console.log("Loading dataset...");
  const cities = await loadDataset();
  console.log(`✓ Loaded ${cities.length} cities\n`);

  console.log("Building KD-Tree...");
  const kdTree = new KDTree();
  kdTree.build(cities);
  const kdTreeBuildTime = kdTree.getBuildTime();
  console.log(`✓ KD-Tree built in ${kdTreeBuildTime.toFixed(2)}ms\n`);

  console.log("Building Ball Tree...");
  const ballTree = new BallTree();
  ballTree.build(cities);
  const ballTreeBuildTime = ballTree.getBuildTime();
  console.log(`✓ Ball Tree built in ${ballTreeBuildTime.toFixed(2)}ms\n`);

  const ballTreeMemoryMB = (ballTree.getNodeCount() * 120) / (1024 * 1024);
  const kdTreeMemoryMB = (kdTree.getNodeCount() * 120) / (1024 * 1024);
  console.log("Memory Footprint:");
  console.log(`  Ball Tree: ~${ballTreeMemoryMB.toFixed(2)} MB`);
  console.log(`  KD-Tree:  ~${kdTreeMemoryMB.toFixed(2)} MB\n`);

  const rng = new SeededRandom(42);
  const queryCount = 5000;
  console.log(`Generating ${queryCount} test queries with seed=42...`);

  const queries: Array<{ lat: number; lon: number; k: number }> = [];
  for (let i = 0; i < queryCount; i++) {
    const randomCity = cities[Math.floor(rng.next() * cities.length)];
    queries.push({
      lat: randomCity.lat,
      lon: randomCity.lon,
      k: [1, 5, 10, 25, 50][Math.floor(rng.next() * 5)],
    });
  }
  console.log(`✓ Generated ${queries.length} queries\n`);

  console.log("Benchmarking different k values...");
  console.log("-".repeat(80));
  console.log("k\t| Ball Tree (ms) | KD-Tree (ms) | Speedup");
  console.log("-".repeat(80));

  const kValues = [1, 5, 10, 25, 50];
  for (const k of kValues) {
    const testQueries = queries.filter((q) => q.k === k).slice(0, 100);

    let ballTreeTotalTime = 0;
    let kdTreeTotalTime = 0;

    for (const query of testQueries) {
      const ballResult = ballTree.knnSearch(query.lat, query.lon, k);
      ballTreeTotalTime += ballResult.timeMs;

      const kdResult = kdTree.knnSearch(query.lat, query.lon, k);
      kdTreeTotalTime += kdResult.timeMs;
    }

    const ballAvg = ballTreeTotalTime / testQueries.length;
    const kdAvg = kdTreeTotalTime / testQueries.length;
    const speedup = ballAvg / kdAvg;

    console.log(
      `${k}\t| ${ballAvg.toFixed(2).padStart(14)} | ${kdAvg.toFixed(2).padStart(12)} | ${speedup.toFixed(1)}x`
    );
  }
  console.log("-".repeat(80));
  console.log();

  console.log(`Running stress test with ${queryCount} queries...`);
  let totalBallTreeTime = 0;
  let totalKdTreeTime = 0;
  let maxBallTreeTime = 0;
  let maxKdTreeTime = 0;
  let minBallTreeTime = Infinity;
  let minKdTreeTime = Infinity;

  for (let i = 0; i < queryCount; i++) {
    const query = queries[i];

    const ballResult = ballTree.knnSearch(query.lat, query.lon, query.k);
    totalBallTreeTime += ballResult.timeMs;
    maxBallTreeTime = Math.max(maxBallTreeTime, ballResult.timeMs);
    minBallTreeTime = Math.min(minBallTreeTime, ballResult.timeMs);

    const kdResult = kdTree.knnSearch(query.lat, query.lon, query.k);
    totalKdTreeTime += kdResult.timeMs;
    maxKdTreeTime = Math.max(maxKdTreeTime, kdResult.timeMs);
    minKdTreeTime = Math.min(minKdTreeTime, kdResult.timeMs);

    if ((i + 1) % 1000 === 0) {
      console.log(`  Progress: ${i + 1}/${queryCount} queries processed`);
    }
  }

  console.log();
  console.log("Stress Test Results:");
  console.log("-".repeat(80));
  console.log("Metric              | Ball Tree        | KD-Tree         | Improvement");
  console.log("-".repeat(80));

  const avgBall = totalBallTreeTime / queryCount;
  const avgKd = totalKdTreeTime / queryCount;
  console.log(
    `Average Latency     | ${avgBall.toFixed(2)} ms${" ".repeat(10)} | ${avgKd.toFixed(2)} ms${" ".repeat(8)} | ${(avgBall / avgKd).toFixed(1)}x faster`
  );
  console.log(
    `Worst-Case Latency  | ${maxBallTreeTime.toFixed(2)} ms${" ".repeat(10)} | ${maxKdTreeTime.toFixed(2)} ms${" ".repeat(9)} | ${(maxBallTreeTime / maxKdTreeTime).toFixed(1)}x faster`
  );
  console.log(
    `Best-Case Latency   | ${minBallTreeTime.toFixed(2)} ms${" ".repeat(10)} | ${minKdTreeTime.toFixed(2)} ms${" ".repeat(9)} | ${(minBallTreeTime / minKdTreeTime).toFixed(1)}x faster`
  );

  const ballThroughput = (queryCount / (totalBallTreeTime / 1000)).toFixed(0);
  const kdThroughput = (queryCount / (totalKdTreeTime / 1000)).toFixed(0);
  console.log(
    `Throughput          | ${ballThroughput} q/s${" ".repeat(12)} | ${kdThroughput} q/s${" ".repeat(8)} | ${((parseInt(kdThroughput) / parseInt(ballThroughput))).toFixed(1)}x faster`
  );
  console.log("-".repeat(80));
  console.log();

  console.log("=".repeat(80));
  console.log("Summary:");
  console.log(`  Dataset Size:        ${cities.length.toLocaleString()} cities`);
  console.log(`  Ball Tree Build:     ${ballTreeBuildTime.toFixed(2)}ms`);
  console.log(`  KD-Tree Build:       ${kdTreeBuildTime.toFixed(2)}ms`);
  console.log(`  Queries Tested:      ${queryCount.toLocaleString()}`);
  console.log(`  Average Speedup:     ${(avgBall / avgKd).toFixed(1)}x (KD-Tree vs Ball Tree)`);
  console.log(`  KD-Tree Throughput:  ${kdThroughput} queries/second`);
  console.log(`  Ball Tree Throughput: ${ballThroughput} queries/second`);
  console.log("=".repeat(80));
  console.log();
  console.log("✓ Benchmark complete!");

  process.exit(0);
}

runBenchmarks().catch((error) => {
  console.error("Benchmark failed:", error);
  process.exit(1);
});
