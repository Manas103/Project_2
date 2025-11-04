# What's Near Me? - Spatial Search Application

## Overview 

This is a benchmarking application that demonstrates and compares spatial search algorithms for finding k-nearest neighbors among U.S. cities. The application showcases the performance differences between Ball Tree and KD-Tree spatial indexing on a dataset of 100,000+ geographic coordinates.

**Core Purpose**: It is an educational demonstration of algorithm performance trade-offs for geospatial queries

**Key Features**:
- Interactive search by city name or coordinates
- Real-time performance benchmarking
- Visual comparison of Ball Tree vs. KD-Tree algorithms
- Comprehensive dataset of U.S. cities with synthetic augmentation

## Prerequisites

- **Node.js** (v18 or higher recommended)
- **Python** (v3.8 or higher)
- **npm** (comes with Node.js)

## Installation

1. **Clone or download the project**

2. **Install Node.js dependencies:**
   ```bash
   npm install
   ```

3. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

## Running the Application

The application requires **two services** to run simultaneously:

### 1. Start the Python Algorithms Service

In one terminal window:
```bash
cd python_api
python app.py
```

The Python service will start on `http://localhost:5001` by default.

You can also set a custom port:
```bash
PORT=5001 python app.py
```

### 2. Start the Node.js Server

In another terminal window (from the project root):
```bash
npm run dev
```

The Node.js server will start on `http://localhost:5000` by default.

### 3. Access the Application

Open your browser and navigate to:
```
http://localhost:5000
```

The Node.js server will automatically initialize the Python service with city data on startup.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Build Tool**: Vite for fast development and optimized production builds

**Key Frontend Components**:
- `SearchPanel`: User input for city/coordinate search with autocomplete
- `ResultsTable`: Display k-nearest cities with distance metrics
- `BenchmarkDashboard`: Performance metrics visualization
- `AlgorithmExplanation`: Educational content explaining both algorithms
- `PerformanceChart`: Recharts-based visualizations for algorithm comparison

### Backend Architecture

**TypeScript Server (Node.js/Express)**:
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Pattern**: REST API with JSON payloads
- **Development**: tsx for TypeScript execution in development
- **Production**: Compiled JavaScript with esbuild
- **Role**: Handles data loading, routes API requests, and proxies algorithm calls to Python service

**Python Algorithms Service (Flask)**:
- **Runtime**: Python 3.8+ with Flask
- **Location**: `python_api/app.py`
- **Port**: 5001 (default)
- **Role**: Implements and executes all spatial search algorithms

**Data Layer**:
- In-memory storage via `MemStorage` class (TypeScript)
- Dataset loaded once at server startup
- Python algorithms service initialized with city data on startup
- No persistent database (stateless server)

**Algorithm Implementations** (Python):
1. **Ball Tree** (`python_algorithms/ball_tree.py`):
   - Build Time: O(N log N)
   - Query Time: O(log N) average case
   - Uses metric distance (Haversine) with hypersphere partitioning
   - Efficient pruning based on ball bounds

2. **KD-Tree Spatial Index** (`python_algorithms/kd_tree.py`):
   - Build Time: O(N log N)
   - Query Time: O(log N) average case
   - Uses 3D unit-sphere coordinates for meaningful Euclidean splits
   - Best-first search with priority queue for optimal pruning

3. **Haversine Distance** (`python_algorithms/haversine.py`):
   - Great-circle distance calculation for geographic coordinates
   - Double-precision floating-point for accuracy

4. **Max Heap** (`python_algorithms/max_heap.py`):
   - Custom max-heap implementation for tracking k-nearest neighbors

**Data Generation**:
- Primary source: BRIDGES U.S. Cities API (28,743 real cities)
- Synthetic augmentation: 71,504 additional points using seeded random generation
- Total dataset: 100,247 geographic points
- Reproducible with fixed random seed

**API Endpoints**:
- `POST /api/search`: Execute k-NN search with both algorithms, return results and benchmarks (proxied to Python)
- `GET /api/benchmarks`: Return comprehensive performance metrics comparing Ball Tree vs KD-Tree (proxied to Python)
- `GET /api/cities/search`: Autocomplete suggestions for city names (TypeScript)
- `GET /api/dataset/stats`: Dataset statistics (TypeScript)

### External Dependencies

**Third-Party Services**:
- **BRIDGES API** (`https://bridgesdata.herokuapp.com/api/us_cities`): Source for real U.S. city data with coordinates, population, and elevation

**Database Configuration**:
- Drizzle ORM configured for PostgreSQL via `@neondatabase/serverless`
- Schema defined in `shared/schema.ts` using Zod
- Currently unused (in-memory storage only), but infrastructure ready for persistence
- Migration setup via `drizzle-kit` pointing to `migrations/` directory

**Key NPM Packages**:
- **UI Framework**: React, Wouter, TanStack Query
- **UI Components**: Radix UI primitives, shadcn/ui, Recharts for charts
- **Forms**: React Hook Form with Zod validation via `@hookform/resolvers`
- **Styling**: Tailwind CSS, class-variance-authority, clsx
- **Development**: Vite, tsx, esbuild, TypeScript
- **Database (configured but unused)**: Drizzle ORM, @neondatabase/serverless

**Python Packages**:
- **Flask**: Web framework for the algorithms API
- **flask-cors**: CORS support for cross-origin requests

**Development Tools**:
- PostCSS with Tailwind and Autoprefixer
- TypeScript strict mode with path aliases
- Cross-platform environment variable support via cross-env

**Build Process**:
- Development: Vite dev server with HMR, Express backend via tsx, Python Flask service
- Production: Vite builds client to `dist/public`, esbuild bundles server to `dist/index.js`
- Static assets served from compiled output

**Performance Considerations**:
- Dataset loaded once at Node.js server startup
- Python algorithms service initialized with city data on first request
- Query results cached client-side via React Query
- Benchmark data computed on-demand but cached for reuse
- Stateless server design allows horizontal scaling