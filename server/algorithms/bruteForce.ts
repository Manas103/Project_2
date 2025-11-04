import type { City, SearchResult } from "@shared/schema";
import { haversineDistance, kmToMiles } from "./haversine";
import { MaxHeap } from "./maxHeap";

export function bruteForceKNN(
  cities: City[],
  queryLat: number,
  queryLon: number,
  k: number
): { results: SearchResult[]; timeMs: number } {
  const startTime = performance.now();

  const heap = new MaxHeap<City>(k);

  for (const city of cities) {
    const distance = haversineDistance(queryLat, queryLon, city.lat, city.lon);
    heap.insert(city, distance);
  }

  const sorted = heap.getSorted();
  const results: SearchResult[] = sorted.map((node, index) => ({
    rank: index + 1,
    city: node.item.name,
    state: node.item.state,
    distanceKm: node.distance,
    distanceMi: kmToMiles(node.distance),
    population: node.item.population,
    lat: node.item.lat,
    lon: node.item.lon,
  }));

  const endTime = performance.now();
  const timeMs = endTime - startTime;

  return { results, timeMs };
}
