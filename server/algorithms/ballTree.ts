import type { City, SearchResult } from "@shared/schema";
import { haversineDistance, kmToMiles } from "./haversine";
import { MaxHeap } from "./maxHeap";

interface BallNode {
  pivot: City;
  radius: number;
  left: BallNode | null;
  right: BallNode | null;
  leafPoints: City[] | null;
}

interface PriorityQueueNode {
  node: BallNode;
  distance: number;
}

class PriorityQueue {
  private items: PriorityQueueNode[] = [];

  enqueue(node: BallNode, distance: number): void {
    const queueNode: PriorityQueueNode = { node, distance };
    
    let added = false;
    for (let i = 0; i < this.items.length; i++) {
      if (distance < this.items[i].distance) {
        this.items.splice(i, 0, queueNode);
        added = true;
        break;
      }
    }
    
    if (!added) {
      this.items.push(queueNode);
    }
  }

  dequeue(): BallNode | null {
    const item = this.items.shift();
    return item ? item.node : null;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}

export class BallTree {
  private root: BallNode | null = null;
  private buildTimeMs: number = 0;
  private nodeCount: number = 0;
  private leafSize: number = 10;

  build(cities: City[]): void {
    const startTime = performance.now();

    if (cities.length === 0) {
      this.buildTimeMs = 0;
      return;
    }

    this.root = this.buildRecursive(cities);
    const endTime = performance.now();
    this.buildTimeMs = endTime - startTime;
  }

  getBuildTime(): number {
    return this.buildTimeMs;
  }

  getNodeCount(): number {
    return this.nodeCount;
  }

  private buildRecursive(points: City[]): BallNode | null {
    if (points.length === 0) return null;

    if (points.length <= this.leafSize) {
      this.nodeCount++;
      const pivot = points[0];
      let maxRadius = 0;
      
      for (const point of points) {
        const dist = haversineDistance(pivot.lat, pivot.lon, point.lat, point.lon);
        if (dist > maxRadius) maxRadius = dist;
      }

      return {
        pivot,
        radius: maxRadius,
        left: null,
        right: null,
        leafPoints: points,
      };
    }

    this.nodeCount++;

    const pivot = this.selectPivot(points);
    
    const distances = points.map(p => ({
      point: p,
      distance: haversineDistance(pivot.lat, pivot.lon, p.lat, p.lon)
    }));

    distances.sort((a, b) => a.distance - b.distance);

    const medianIndex = Math.floor(distances.length / 2);
    const medianDistance = distances[medianIndex].distance;

    const leftPoints: City[] = [];
    const rightPoints: City[] = [];

    for (const item of distances) {
      if (item.distance <= medianDistance) {
        leftPoints.push(item.point);
      } else {
        rightPoints.push(item.point);
      }
    }

    if (leftPoints.length === 0) {
      leftPoints.push(...rightPoints.splice(0, Math.floor(rightPoints.length / 2)));
    }
    if (rightPoints.length === 0) {
      rightPoints.push(...leftPoints.splice(Math.floor(leftPoints.length / 2)));
    }

    let leftRadius = 0;
    for (const point of leftPoints) {
      const dist = haversineDistance(pivot.lat, pivot.lon, point.lat, point.lon);
      if (dist > leftRadius) leftRadius = dist;
    }

    let rightRadius = 0;
    for (const point of rightPoints) {
      const dist = haversineDistance(pivot.lat, pivot.lon, point.lat, point.lon);
      if (dist > rightRadius) rightRadius = dist;
    }

    const leftNode = this.buildRecursive(leftPoints);
    const rightNode = this.buildRecursive(rightPoints);

    const overallRadius = Math.max(leftRadius, rightRadius);

    return {
      pivot,
      radius: overallRadius,
      left: leftNode,
      right: rightNode,
      leafPoints: null,
    };
  }

  private selectPivot(points: City[]): City {
    if (points.length <= 2) return points[0];

    const sampleSize = Math.min(10, points.length);
    const sample = [];
    for (let i = 0; i < sampleSize; i++) {
      const idx = Math.floor(Math.random() * points.length);
      sample.push(points[idx]);
    }

    let bestPivot = sample[0];
    let bestVariance = Infinity;

    for (const candidate of sample) {
      let sumDist = 0;
      let sumDistSq = 0;
      
      for (const point of sample) {
        const dist = haversineDistance(candidate.lat, candidate.lon, point.lat, point.lon);
        sumDist += dist;
        sumDistSq += dist * dist;
      }

      const mean = sumDist / sample.length;
      const variance = (sumDistSq / sample.length) - (mean * mean);

      if (variance < bestVariance) {
        bestVariance = variance;
        bestPivot = candidate;
      }
    }

    return bestPivot;
  }

  knnSearch(
    queryLat: number,
    queryLon: number,
    k: number
  ): { results: SearchResult[]; timeMs: number } {
    const startTime = performance.now();

    const heap = new MaxHeap<City>(k);
    const priorityQueue = new PriorityQueue();

    if (this.root) {
      const rootDist = haversineDistance(
        queryLat,
        queryLon,
        this.root.pivot.lat,
        this.root.pivot.lon
      );
      const rootMinDist = Math.max(0, rootDist - this.root.radius);
      priorityQueue.enqueue(this.root, rootMinDist);

      while (!priorityQueue.isEmpty()) {
        const currentNode = priorityQueue.dequeue();
        if (!currentNode) break;

        if (currentNode.leafPoints) {
          for (const city of currentNode.leafPoints) {
            const distance = haversineDistance(queryLat, queryLon, city.lat, city.lon);
            heap.insert(city, distance);
          }
        } else {
          const pivotDist = haversineDistance(
            queryLat,
            queryLon,
            currentNode.pivot.lat,
            currentNode.pivot.lon
          );
          heap.insert(currentNode.pivot, pivotDist);

          if (currentNode.left) {
            const leftDist = haversineDistance(
              queryLat,
              queryLon,
              currentNode.left.pivot.lat,
              currentNode.left.pivot.lon
            );
            const leftMinDist = Math.max(0, leftDist - currentNode.left.radius);
            
            const maxDist = heap.size() < k ? Infinity : heap.max();
            if (heap.size() < k || leftMinDist < maxDist) {
              priorityQueue.enqueue(currentNode.left, leftMinDist);
            }
          }

          if (currentNode.right) {
            const rightDist = haversineDistance(
              queryLat,
              queryLon,
              currentNode.right.pivot.lat,
              currentNode.right.pivot.lon
            );
            const rightMinDist = Math.max(0, rightDist - currentNode.right.radius);
            
            const maxDist = heap.size() < k ? Infinity : heap.max();
            if (heap.size() < k || rightMinDist < maxDist) {
              priorityQueue.enqueue(currentNode.right, rightMinDist);
            }
          }
        }
      }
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
}

