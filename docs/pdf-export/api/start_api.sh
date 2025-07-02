
#!/bin/bash
# Start the Live Metrics API server

echo "🚀 Starting Quantum2025Mind Live Metrics API..."

# Set environment variables
export METRICS_API_KEY=${METRICS_API_KEY:-quantum2025-dev-key}
export PORT=${PORT:-8000}

# Install dependencies if needed
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
fi

echo "📥 Installing dependencies..."
source venv/bin/activate
pip install -r requirements.txt

echo "🌐 Starting API server on port $PORT..."
echo "🔑 Using API key: ${METRICS_API_KEY:0:10}..."

# Start the server
python main.py

