import { z } from "zod";

export const citySchema = z.object({
  id: z.number(),
  name: z.string(),
  state: z.string(),
  lat: z.number(),
  lon: z.number(),
  population: z.number(),
  elevation: z.number(),
  isSynthetic: z.boolean(),
});

export type City = z.infer<typeof citySchema>;

export const searchByCitySchema = z.object({
  type: z.literal("city"),
  city: z.string(),
  k: z.number().int().min(1).max(50),
});

export const searchByCoordsSchema = z.object({
  type: z.literal("coords"),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  k: z.number().int().min(1).max(50),
});

export const searchRequestSchema = z.discriminatedUnion("type", [
  searchByCitySchema,
  searchByCoordsSchema,
]);

export type SearchRequest = z.infer<typeof searchRequestSchema>;

export const searchResultSchema = z.object({
  rank: z.number(),
  city: z.string(),
  state: z.string(),
  distanceKm: z.number(),
  distanceMi: z.number(),
  population: z.number(),
  lat: z.number(),
  lon: z.number(),
});

export type SearchResult = z.infer<typeof searchResultSchema>;

export const benchmarkResultSchema = z.object({
  buildTime: z.number(),
  avgLatencyKdTree: z.number(),
  avgLatencyBallTree: z.number(),
  memoryUsage: z.number(),
  throughput: z.number(),
  performanceData: z.array(z.object({
    k: z.number(),
    ballTree: z.number(),
    kdTree: z.number(),
  })),
  memoryData: z.array(z.object({
    size: z.number(),
    ballTree: z.number(),
    kdTree: z.number(),
  })),
  distributionData: z.array(z.object({
    region: z.string(),
    dense: z.number(),
    sparse: z.number(),
  })),
});

export type BenchmarkResult = z.infer<typeof benchmarkResultSchema>;
