import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import SearchPanel from "@/components/SearchPanel";
import ResultsTable, { CityResult } from "@/components/ResultsTable";
import BenchmarkDashboard from "@/components/BenchmarkDashboard";
import AlgorithmExplanation from "@/components/AlgorithmExplanation";
import AdvancedBenchmarks from "@/components/AdvancedBenchmarks";
import DatasetInfo from "@/components/DatasetInfo";
import Footer from "@/components/Footer";

export default function Home() {
  const [results, setResults] = useState<CityResult[]>([]);
  const [searchBenchmarks, setSearchBenchmarks] = useState<any>(null);
  const { toast } = useToast();

  const searchMutation = useMutation({
    mutationFn: async (params: any) => {
      const response = await fetch("/api/search", {
        method: "POST",
        body: JSON.stringify(params),
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error("Search failed");
      return response.json();
    },
    onSuccess: (data: any) => {
      setResults(data.results);
      setSearchBenchmarks(data.benchmarks);
    },
    onError: (error: any) => {
      toast({
        title: "Search Error",
        description: error.message || "Failed to search cities",
        variant: "destructive",
      });
    },
  });

  const handleSearch = (params: any) => {
    searchMutation.mutate(params);
  };

  const { data: benchmarkData } = useQuery<any>({
    queryKey: ["/api/benchmarks"],
    staleTime: 60000,
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <HeroSection />
      
      <main className="flex-1">
        <section id="search-section" className="container px-6 py-16 max-w-7xl mx-auto">
          <div className="grid md:grid-cols-5 gap-8">
            <div className="md:col-span-2">
              <SearchPanel onSearch={handleSearch} />
            </div>
            <div className="md:col-span-3">
              <ResultsTable results={results} loading={searchMutation.isPending} />
              {searchBenchmarks && (
                <div className="mt-6 p-6 bg-muted/30 rounded-lg border">
                  <h3 className="font-semibold mb-4">Query Performance</h3>
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground">Ball Tree Time</div>
                      <div className="text-lg font-mono font-semibold">
                        {searchBenchmarks.ballTreeTimeMs.toFixed(2)}ms
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">KD-Tree Time</div>
                      <div className="text-lg font-mono font-semibold text-primary">
                        {searchBenchmarks.kdTreeTimeMs.toFixed(2)}ms
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Speedup</div>
                      <div className="text-lg font-mono font-semibold text-green-600 dark:text-green-400">
                        {searchBenchmarks.speedup.toFixed(1)}x faster
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="container px-6 py-16 max-w-7xl mx-auto border-t">
          <AlgorithmExplanation />
        </section>

        {benchmarkData && (
          <>
            <section className="container px-6 py-16 max-w-7xl mx-auto border-t">
              <BenchmarkDashboard data={benchmarkData} />
            </section>

            <section className="container px-6 py-16 max-w-7xl mx-auto border-t">
              <AdvancedBenchmarks
                memoryData={benchmarkData.memoryData}
                distributionData={benchmarkData.distributionData}
                buildTime={benchmarkData.buildTime}
                avgLatencyKdTree={benchmarkData.avgLatencyKdTree}
                avgLatencyBallTree={benchmarkData.avgLatencyBallTree}
                performanceData={benchmarkData.performanceData}
                datasetSize={benchmarkData.datasetSize}
              />
            </section>
          </>
        )}

        <section className="container px-6 py-16 max-w-7xl mx-auto border-t">
          <DatasetInfo />
        </section>
      </main>

      <Footer />
    </div>
  );
}
