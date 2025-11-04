import type { City, SearchResult } from "@shared/schema";
import { haversineDistance, kmToMiles } from "./haversine";
import { MaxHeap } from "./maxHeap";

interface Point3D {
  x: number;
  y: number;
  z: number;
  city: City;
}

function latLonTo3D(lat: number, lon: number): { x: number; y: number; z: number } {
  const latRad = (lat * Math.PI) / 180;
  const lonRad = (lon * Math.PI) / 180;

  return {
    x: Math.cos(latRad) * Math.cos(lonRad),
    y: Math.cos(latRad) * Math.sin(lonRad),
    z: Math.sin(latRad),
  };
}

class KDNode {
  point: Point3D;
  left: KDNode | null = null;
  right: KDNode | null = null;
  axis: number;

  constructor(point: Point3D, axis: number) {
    this.point = point;
    this.axis = axis;
  }
}

interface PriorityQueueNode {
  node: KDNode;
  distance: number;
}

class PriorityQueue {
  private items: PriorityQueueNode[] = [];

  enqueue(node: KDNode, distance: number): void {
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

  dequeue(): KDNode | null {
    const item = this.items.shift();
    return item ? item.node : null;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}

export class KDTree {
  private root: KDNode | null = null;
  private buildTimeMs: number = 0;
  private nodeCount: number = 0;

  build(cities: City[]): void {
    const startTime = performance.now();

    const points: Point3D[] = cities.map((city) => ({
      ...latLonTo3D(city.lat, city.lon),
      city,
    }));

    this.root = this.buildRecursive(points, 0);

    const endTime = performance.now();
    this.buildTimeMs = endTime - startTime;
  }

  getBuildTime(): number {
    return this.buildTimeMs;
  }

  getNodeCount(): number {
    return this.nodeCount;
  }

  private buildRecursive(points: Point3D[], depth: number): KDNode | null {
    if (points.length === 0) return null;
    
    this.nodeCount++;
    
    if (points.length === 1) return new KDNode(points[0], depth % 3);

    const axis = depth % 3;

    const sorted = [...points].sort((a, b) => {
      if (axis === 0) return a.x - b.x;
      if (axis === 1) return a.y - b.y;
      return a.z - b.z;
    });

    const medianIndex = Math.floor(sorted.length / 2);
    const node = new KDNode(sorted[medianIndex], axis);

    node.left = this.buildRecursive(sorted.slice(0, medianIndex), depth + 1);
    node.right = this.buildRecursive(sorted.slice(medianIndex + 1), depth + 1);

    return node;
  }

  knnSearch(
    queryLat: number,
    queryLon: number,
    k: number
  ): { results: SearchResult[]; timeMs: number } {
    const startTime = performance.now();

    const queryPoint = latLonTo3D(queryLat, queryLon);
    const heap = new MaxHeap<City>(k);
    const priorityQueue = new PriorityQueue();

    if (this.root) {
      priorityQueue.enqueue(this.root, 0);

      while (!priorityQueue.isEmpty()) {
        const currentNode = priorityQueue.dequeue();
        if (!currentNode) break;

        const distance = haversineDistance(
          queryLat,
          queryLon,
          currentNode.point.city.lat,
          currentNode.point.city.lon
        );
        heap.insert(currentNode.point.city, distance);

        const axis = currentNode.axis;
        let queryValue: number, nodeValue: number;

        if (axis === 0) {
          queryValue = queryPoint.x;
          nodeValue = currentNode.point.x;
        } else if (axis === 1) {
          queryValue = queryPoint.y;
          nodeValue = currentNode.point.y;
        } else {
          queryValue = queryPoint.z;
          nodeValue = currentNode.point.z;
        }

        const goLeft = queryValue < nodeValue;
        const firstBranch = goLeft ? currentNode.left : currentNode.right;
        const secondBranch = goLeft ? currentNode.right : currentNode.left;

        const distanceToPlane = Math.abs(queryValue - nodeValue);

        if (firstBranch) {
          const dist3D = this.euclideanDistance3D(queryPoint, firstBranch.point);
          priorityQueue.enqueue(firstBranch, dist3D);
        }

        const maxDistKm = heap.size() < k ? Infinity : heap.max();
        const planeDistKm = distanceToPlane * 6371.0;

        if (secondBranch && (heap.size() < k || planeDistKm < maxDistKm)) {
          const dist3D = this.euclideanDistance3D(queryPoint, secondBranch.point);
          priorityQueue.enqueue(secondBranch, dist3D);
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

  private euclideanDistance3D(p1: { x: number; y: number; z: number }, p2: Point3D): number {
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    const dz = p1.z - p2.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }
}
