import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from flask import Flask, request, jsonify
from flask_cors import CORS
import time
import random
from typing import List, Dict, Optional

from python_algorithms.kd_tree import KDTree
from python_algorithms.ball_tree import BallTree

app = Flask(__name__)
CORS(app)

cities_data: List[Dict] = []
kd_tree: Optional[KDTree] = None
ball_tree: Optional[BallTree] = None

class SeededRandom:
    def __init__(self, seed: int = 42):
        self.seed = seed

    def next(self) -> float:
        self.seed = (self.seed * 1664525 + 1013904223) % 4294967296
        return self.seed / 4294967296

@app.route('/api/search', methods=['POST'])
def search():
    try:
        data = request.json
        search_type = data.get('type')
        k = data.get('k', 10)

        query_lat = None
        query_lon = None
        searched_city_name = None

        if search_type == 'city':
            city_name = data.get('city', '').lower().strip()
            city = None
            for c in cities_data:
                if not c.get('isSynthetic', False):
                    if c['name'].lower() == city_name or city_name in c['name'].lower():
                        city = c
                        break
            
            if not city:
                return jsonify({'error': 'City not found'}), 404
            
            query_lat = city['lat']
            query_lon = city['lon']
            searched_city_name = city_name
        else:
            query_lat = data.get('lat')
            query_lon = data.get('lon')

        search_k = max(k * 10, 50) if search_type == 'city' else k

        ball_tree_result = ball_tree.knn_search(query_lat, query_lon, search_k)
        kd_tree_result = kd_tree.knn_search(query_lat, query_lon, search_k)

        filtered_results = kd_tree_result['results']
        if search_type == 'city' and searched_city_name:
            city_map = {}
            for c in cities_data:
                key = f"{c['name'].lower()}|{c['state']}|{c['lat']:.6f}|{c['lon']:.6f}"
                city_map[key] = c

            searched_lower = searched_city_name.lower()
            
            filtered_results = []
            for r in kd_tree_result['results']:
                city_key = f"{r['city'].lower()}|{r['state']}|{r['lat']:.6f}|{r['lon']:.6f}"
                original_city = city_map.get(city_key)
                
                if not original_city:
                    for c in cities_data:
                        if (c['name'].lower() == r['city'].lower() and
                            c['state'] == r['state'] and
                            abs(c['lat'] - r['lat']) < 0.0001 and
                            abs(c['lon'] - r['lon']) < 0.0001):
                            original_city = c
                            break
                
                if original_city and original_city.get('isSynthetic', False):
                    continue
                if '(area' in r['city'].lower():
                    continue
                if r['city'].lower() == searched_lower:
                    continue
                
                filtered_results.append(r)
            
            if len(filtered_results) < k:
                extended_search_k = max(search_k * 2, 100)
                extended_result = kd_tree.knn_search(query_lat, query_lon, extended_search_k)
                
                filtered_results = []
                for r in extended_result['results']:
                    city_key = f"{r['city'].lower()}|{r['state']}|{r['lat']:.6f}|{r['lon']:.6f}"
                    original_city = city_map.get(city_key)
                    
                    if not original_city:
                        for c in cities_data:
                            if (c['name'].lower() == r['city'].lower() and
                                c['state'] == r['state'] and
                                abs(c['lat'] - r['lat']) < 0.0001 and
                                abs(c['lon'] - r['lon']) < 0.0001):
                                original_city = c
                                break
                    
                    if original_city and original_city.get('isSynthetic', False):
                        continue
                    if '(area' in r['city'].lower():
                        continue
                    if r['city'].lower() == searched_lower:
                        continue
                    
                    filtered_results.append(r)
            
            filtered_results = filtered_results[:k]

        return jsonify({
            'results': filtered_results,
            'benchmarks': {
                'ballTreeTimeMs': ball_tree_result['timeMs'],
                'kdTreeTimeMs': kd_tree_result['timeMs'],
                'speedup': ball_tree_result['timeMs'] / kd_tree_result['timeMs'],
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/benchmarks', methods=['GET'])
def benchmarks():
    try:
        kd_tree_build_time = kd_tree.get_build_time()
        ball_tree_build_time = ball_tree.get_build_time()
        kd_tree_node_count = kd_tree.get_node_count()
        ball_tree_node_count = ball_tree.get_node_count()
        
        bytes_per_node = 120
        kd_tree_memory_mb = (kd_tree_node_count * bytes_per_node) / (1024 * 1024)
        ball_tree_memory_mb = (ball_tree_node_count * bytes_per_node) / (1024 * 1024)

        k_values = [1, 5, 10, 25, 50]
        performance_data = []
        
        rng = SeededRandom(42)

        for k in k_values:
            ball_tree_total_time = 0.0
            kd_tree_total_time = 0.0
            queries_per_k = 100

            for i in range(queries_per_k):
                random_city = cities_data[int(rng.next() * len(cities_data))]
                
                ball_tree_result = ball_tree.knn_search(random_city['lat'], random_city['lon'], k)
                ball_tree_total_time += ball_tree_result['timeMs']

                kd_tree_result = kd_tree.knn_search(random_city['lat'], random_city['lon'], k)
                kd_tree_total_time += kd_tree_result['timeMs']

            performance_data.append({
                'k': k,
                'ballTree': ball_tree_total_time / queries_per_k,
                'kdTree': kd_tree_total_time / queries_per_k,
            })

        memory_data = []
        dataset_sizes = [10000, 25000, 50000, 75000, len(cities_data)]
        dataset_size_labels = [10, 25, 50, 75, 100]
        
        for i in range(len(dataset_sizes)):
            target_size = dataset_sizes[i]
            subset_cities = cities_data[:target_size]
            
            test_kd_tree = KDTree()
            test_kd_tree.build(subset_cities)
            kd_tree_node_count = test_kd_tree.get_node_count()
            kd_tree_mem = (kd_tree_node_count * bytes_per_node) / (1024 * 1024)
            
            test_ball_tree = BallTree()
            test_ball_tree.build(subset_cities)
            ball_tree_node_count = test_ball_tree.get_node_count()
            ball_tree_mem = (ball_tree_node_count * bytes_per_node) / (1024 * 1024)
            
            memory_data.append({
                'size': dataset_size_labels[i],
                'ballTree': ball_tree_mem,
                'kdTree': kd_tree_mem,
            })

        distribution_data = []
        
        regions = [
            {'name': 'Northeast', 'latMin': 40.0, 'latMax': 47.5, 'lonMin': -80.0, 'lonMax': -66.9},
            {'name': 'Southeast', 'latMin': 24.5, 'latMax': 40.0, 'lonMin': -90.0, 'lonMax': -75.0},
            {'name': 'Midwest', 'latMin': 36.0, 'latMax': 49.0, 'lonMin': -105.0, 'lonMax': -80.0},
            {'name': 'Southwest', 'latMin': 25.0, 'latMax': 40.0, 'lonMin': -125.0, 'lonMax': -100.0},
            {'name': 'West', 'latMin': 32.0, 'latMax': 49.0, 'lonMin': -125.0, 'lonMax': -102.0},
        ]
        
        for region in regions:
            region_cities = [
                c for c in cities_data
                if region['latMin'] <= c['lat'] <= region['latMax'] and
                   region['lonMin'] <= c['lon'] <= region['lonMax']
            ]
            
            if len(region_cities) < 10:
                distribution_data.append({
                    'region': region['name'],
                    'dense': performance_data[1]['kdTree'],
                    'sparse': performance_data[1]['kdTree'],
                })
                continue
            
            region_tree = KDTree()
            region_tree.build(region_cities)
            
            dense_queries = []
            sparse_queries = []
            
            sample_step = max(1, len(region_cities) // 100)
            for i in range(0, len(region_cities), sample_step):
                city = region_cities[i]
                
                neighbor_result = region_tree.knn_search(city['lat'], city['lon'], 20)
                neighbor_count = 0
                
                for neighbor in neighbor_result['results']:
                    if neighbor['distanceKm'] < 1.0:
                        continue
                    if neighbor['distanceKm'] < 50:
                        neighbor_count += 1
                
                if neighbor_count >= 10:
                    dense_queries.append(city)
                elif neighbor_count < 3:
                    sparse_queries.append(city)
            
            dense_sample = dense_queries[:min(50, len(dense_queries))]
            sparse_sample = sparse_queries[:min(50, len(sparse_queries))]
            
            dense_total_time = 0.0
            if dense_sample:
                for query_city in dense_sample:
                    result = region_tree.knn_search(query_city['lat'], query_city['lon'], 5)
                    dense_total_time += result['timeMs']
            dense_avg = dense_total_time / len(dense_sample) if dense_sample else performance_data[1]['kdTree']
            
            sparse_total_time = 0.0
            if sparse_sample:
                for query_city in sparse_sample:
                    result = region_tree.knn_search(query_city['lat'], query_city['lon'], 5)
                    sparse_total_time += result['timeMs']
            sparse_avg = sparse_total_time / len(sparse_sample) if sparse_sample else performance_data[1]['kdTree']
            
            distribution_data.append({
                'region': region['name'],
                'dense': dense_avg,
                'sparse': sparse_avg,
            })

        avg_ball_tree = sum(d['ballTree'] for d in performance_data) / len(performance_data)
        avg_kd_tree = sum(d['kdTree'] for d in performance_data) / len(performance_data)

        return jsonify({
            'buildTime': ball_tree_build_time,
            'avgLatencyKdTree': avg_kd_tree,
            'avgLatencyBallTree': avg_ball_tree,
            'memoryUsage': ball_tree_memory_mb,
            'throughput': int(1000 / avg_ball_tree),
            'nodeCount': ball_tree_node_count,
            'datasetSize': len(cities_data),
            'performanceData': performance_data,
            'memoryData': memory_data,
            'distributionData': distribution_data,
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/initialize', methods=['POST'])
def initialize():
    try:
        data = request.json
        cities = data.get('cities', [])
        
        global cities_data, kd_tree, ball_tree
        
        cities_data = cities
        
        print("Building KD-Tree...")
        kd_tree = KDTree()
        kd_tree.build(cities_data)
        print(f"KD-Tree built in {kd_tree.get_build_time():.2f}ms")

        print("Building Ball Tree...")
        ball_tree = BallTree()
        ball_tree.build(cities_data)
        print(f"Ball Tree built in {ball_tree.get_build_time():.2f}ms")
        
        return jsonify({'status': 'initialized'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    app.run(host='localhost', port=port, debug=False)

