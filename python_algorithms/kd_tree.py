import math
import time
from typing import List, Dict, Optional, Tuple
from dataclasses import dataclass

from .haversine import haversine_distance, km_to_miles
from .max_heap import MaxHeap

@dataclass
class Point3D:
    x: float
    y: float
    z: float
    city: Dict

class KDNode:
    def __init__(self, point: Point3D, axis: int):
        self.point = point
        self.left: Optional['KDNode'] = None
        self.right: Optional['KDNode'] = None
        self.axis = axis

class PriorityQueueNode:
    def __init__(self, node: KDNode, distance: float):
        self.node = node
        self.distance = distance

class PriorityQueue:
    def __init__(self):
        self.items: List[PriorityQueueNode] = []

    def enqueue(self, node: KDNode, distance: float) -> None:
        queue_node = PriorityQueueNode(node, distance)
        
        added = False
        for i in range(len(self.items)):
            if distance < self.items[i].distance:
                self.items.insert(i, queue_node)
                added = True
                break
        
        if not added:
            self.items.append(queue_node)

    def dequeue(self) -> Optional[KDNode]:
        if not self.items:
            return None
        return self.items.pop(0).node

    def is_empty(self) -> bool:
        return len(self.items) == 0

def lat_lon_to_3d(lat: float, lon: float) -> Tuple[float, float, float]:
    lat_rad = lat * math.pi / 180
    lon_rad = lon * math.pi / 180

    x = math.cos(lat_rad) * math.cos(lon_rad)
    y = math.cos(lat_rad) * math.sin(lon_rad)
    z = math.sin(lat_rad)

    return (x, y, z)

class KDTree:
    def __init__(self):
        self.root: Optional[KDNode] = None
        self.build_time_ms: float = 0.0
        self.node_count: int = 0

    def build(self, cities: List[Dict]) -> None:
        start_time = time.perf_counter()

        points = []
        for city in cities:
            x, y, z = lat_lon_to_3d(city['lat'], city['lon'])
            points.append(Point3D(x, y, z, city))

        self.root = self._build_recursive(points, 0)

        end_time = time.perf_counter()
        self.build_time_ms = (end_time - start_time) * 1000

    def get_build_time(self) -> float:
        return self.build_time_ms

    def get_node_count(self) -> int:
        return self.node_count

    def _build_recursive(self, points: List[Point3D], depth: int) -> Optional[KDNode]:
        if not points:
            return None
        
        self.node_count += 1
        
        if len(points) == 1:
            return KDNode(points[0], depth % 3)

        axis = depth % 3

        sorted_points = sorted(points, key=lambda p: [p.x, p.y, p.z][axis])

        median_index = len(sorted_points) // 2
        node = KDNode(sorted_points[median_index], axis)

        node.left = self._build_recursive(sorted_points[:median_index], depth + 1)
        node.right = self._build_recursive(sorted_points[median_index + 1:], depth + 1)

        return node

    def knn_search(self, query_lat: float, query_lon: float, k: int) -> Dict:
        start_time = time.perf_counter()

        query_point = lat_lon_to_3d(query_lat, query_lon)
        heap = MaxHeap(k)
        priority_queue = PriorityQueue()

        if self.root:
            priority_queue.enqueue(self.root, 0)

            while not priority_queue.is_empty():
                current_node = priority_queue.dequeue()
                if not current_node:
                    break

                distance = haversine_distance(
                    query_lat,
                    query_lon,
                    current_node.point.city['lat'],
                    current_node.point.city['lon']
                )
                heap.insert(current_node.point.city, distance)

                axis = current_node.axis
                if axis == 0:
                    query_value = query_point[0]
                    node_value = current_node.point.x
                elif axis == 1:
                    query_value = query_point[1]
                    node_value = current_node.point.y
                else:
                    query_value = query_point[2]
                    node_value = current_node.point.z

                go_left = query_value < node_value
                first_branch = current_node.left if go_left else current_node.right
                second_branch = current_node.right if go_left else current_node.left

                distance_to_plane = abs(query_value - node_value)

                if first_branch:
                    dist_3d = self._euclidean_distance_3d(query_point, first_branch.point)
                    priority_queue.enqueue(first_branch, dist_3d)

                max_dist_km = float('inf') if heap.size() < k else heap.max()
                plane_dist_km = distance_to_plane * 6371.0

                if second_branch and (heap.size() < k or plane_dist_km < max_dist_km):
                    dist_3d = self._euclidean_distance_3d(query_point, second_branch.point)
                    priority_queue.enqueue(second_branch, dist_3d)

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

    def _euclidean_distance_3d(self, p1: Tuple[float, float, float], p2: Point3D) -> float:
        dx = p1[0] - p2.x
        dy = p1[1] - p2.y
        dz = p1[2] - p2.z
        return math.sqrt(dx * dx + dy * dy + dz * dz)

