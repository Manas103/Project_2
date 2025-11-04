# Python Algorithms API

This directory contains the Python implementation of the spatial search algorithms (KD-Tree and Ball Tree).

## Setup

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

## Running

Start the Python API service:
```bash
cd python_api
python app.py
```

The service will run on `http://localhost:5001` by default.

You can also set the PORT environment variable:
```bash
PORT=5001 python app.py
```

## API Endpoints

- `POST /api/initialize` - Initialize algorithms with city data
- `POST /api/search` - Execute k-NN search
- `GET /api/benchmarks` - Get benchmark data

