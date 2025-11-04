import math
import random
import time
from typing import List, Dict, Optional
from dataclasses import dataclass

from .haversine import haversine_distance, km_to_miles
from .max_heap import MaxHeap

@dataclass
class BallNode:
    pivot: Dict
    radius: float
    left: Optional['BallNode'] = None
    right: Optional['BallNode'] = None
    leaf_points: Optional[List[Dict]] = None

class PriorityQueueNode:
    def __init__(self, node: BallNode, distance: float):
        self.node = node
        self.distance = distance

class PriorityQueue:
    def __init__(self):
        self.items: List[PriorityQueueNode] = []

    def enqueue(self, node: BallNode, distance: float) -> None:
        queue_node = PriorityQueueNode(node, distance)
        
        added = False
        for i in range(len(self.items)):
            if distance < self.items[i].distance:
                self.items.insert(i, queue_node)
                added = True
                break
        
        if not added:
            self.items.append(queue_node)

    def dequeue(self) -> Optional[BallNode]:
        if not self.items:
            return None
        return self.items.pop(0).node

    def is_empty(self) -> bool:
        return len(self.items) == 0

class BallTree:
    def __init__(self):
        self.root: Optional[BallNode] = None
        self.build_time_ms: float = 0.0
        self.node_count: int = 0
        self.leaf_size: int = 10

    def build(self, cities: List[Dict]) -> None:
        start_time = time.perf_counter()

        if not cities:
            self.build_time_ms = 0.0
            return

        self.root = self._build_recursive(cities)
        end_time = time.perf_counter()
        self.build_time_ms = (end_time - start_time) * 1000

    def get_build_time(self) -> float:
        return self.build_time_ms

    def get_node_count(self) -> int:
        return self.node_count

    def _build_recursive(self, points: List[Dict]) -> Optional[BallNode]:
        if not points:
            return None

        if len(points) <= self.leaf_size:
            self.node_count += 1
            pivot = points[0]
            max_radius = 0.0
            
            for point in points:
                dist = haversine_distance(
                    pivot['lat'], pivot['lon'],
                    point['lat'], point['lon']
                )
                if dist > max_radius:
                    max_radius = dist

            return BallNode(
                pivot=pivot,
                radius=max_radius,
                left=None,
                right=None,
                leaf_points=points
            )

        self.node_count += 1

        pivot = self._select_pivot(points)
        
        distances = []
        for point in points:
            dist = haversine_distance(
                pivot['lat'], pivot['lon'],
                point['lat'], point['lon']
            )
            distances.append({'point': point, 'distance': dist})

        distances.sort(key=lambda x: x['distance'])

        median_index = len(distances) // 2
        median_distance = distances[median_index]['distance']

        left_points = []
        right_points = []

        for item in distances:
            if item['distance'] <= median_distance:
                left_points.append(item['point'])
            else:
                right_points.append(item['point'])

        if not left_points:
            split_point = len(right_points) // 2
            left_points = right_points[:split_point]
            right_points = right_points[split_point:]
        if not right_points:
            split_point = len(left_points) // 2
            right_points = left_points[split_point:]
            left_points = left_points[:split_point]

        left_radius = 0.0
        for point in left_points:
            dist = haversine_distance(
                pivot['lat'], pivot['lon'],
                point['lat'], point['lon']
            )
            if dist > left_radius:
                left_radius = dist

        right_radius = 0.0
        for point in right_points:
            dist = haversine_distance(
                pivot['lat'], pivot['lon'],
                point['lat'], point['lon']
            )
            if dist > right_radius:
                right_radius = dist

        left_node = self._build_recursive(left_points)
        right_node = self._build_recursive(right_points)

        overall_radius = max(left_radius, right_radius)

        return BallNode(
            pivot=pivot,
            radius=overall_radius,
            left=left_node,
            right=right_node,
            leaf_points=None
        )

    def _select_pivot(self, points: List[Dict]) -> Dict:
        if len(points) <= 2:
            return points[0]

        sample_size = min(10, len(points))
        sample = random.sample(points, sample_size)

        best_pivot = sample[0]
        best_variance = float('inf')

        for candidate in sample:
            sum_dist = 0.0
            sum_dist_sq = 0.0
            
            for point in sample:
                dist = haversine_distance(
                    candidate['lat'], candidate['lon'],
                    point['lat'], point['lon']
                )
                sum_dist += dist
                sum_dist_sq += dist * dist

            mean = sum_dist / len(sample)
            variance = (sum_dist_sq / len(sample)) - (mean * mean)

            if variance < best_variance:
                best_variance = variance
                best_pivot = candidate

        return best_pivot

    def knn_search(self, query_lat: float, query_lon: float, k: int) -> Dict:
        start_time = time.perf_counter()

        heap = MaxHeap(k)
        priority_queue = PriorityQueue()

        if self.root:
            root_dist = haversine_distance(
                query_lat,
                query_lon,
                self.root.pivot['lat'],
                self.root.pivot['lon']
            )
            root_min_dist = max(0, root_dist - self.root.radius)
            priority_queue.enqueue(self.root, root_min_dist)

            while not priority_queue.is_empty():
                current_node = priority_queue.dequeue()
                if not current_node:
                    break

                if current_node.leaf_points:
                    for city in current_node.leaf_points:
                        distance = haversine_distance(
                            query_lat, query_lon,
                            city['lat'], city['lon']
                        )
                        heap.insert(city, distance)
                else:
                    pivot_dist = haversine_distance(
                        query_lat,
                        query_lon,
                        current_node.pivot['lat'],
                        current_node.pivot['lon']
                    )
                    heap.insert(current_node.pivot, pivot_dist)

                    if current_node.left:
                        left_dist = haversine_distance(
                            query_lat,
                            query_lon,
                            current_node.left.pivot['lat'],
                            current_node.left.pivot['lon']
                        )
                        left_min_dist = max(0, left_dist - current_node.left.radius)
                        
                        max_dist = float('inf') if heap.size() < k else heap.max()
                        if heap.size() < k or left_min_dist < max_dist:
                            priority_queue.enqueue(current_node.left, left_min_dist)

                    if current_node.right:
                        right_dist = haversine_distance(
                            query_lat,
                            query_lon,
                            current_node.right.pivot['lat'],
                            current_node.right.pivot['lon']
                        )
                        right_min_dist = max(0, right_dist - current_node.right.radius)
                        
                        max_dist = float('inf') if heap.size() < k else heap.max()
                        if heap.size() < k or right_min_dist < max_dist:
                            priority_queue.enqueue(current_node.right, right_min_dist)

        sorted_results = heap.get_sorted()
        results = []
        for index, node in enumerate(sorted_results):
            results.append({
                'rank': index + 1,
                'city': node.item['name'],
                'state': node.item['state'],
                'distanceKm': node.distance,
                'distanceMi': km_to_miles(node.distance),
                'population': node.item['population'],
                'lat': node.item['lat'],
                'lon': node.item['lon'],
            })

        end_time = time.perf_counter()
        time_ms = (end_time - start_time) * 1000

        return {'results': results, 'timeMs': time_ms}

