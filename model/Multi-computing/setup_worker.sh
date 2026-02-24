#!/bin/bash
# ============================================================================
# TSP Industrial RAG - Universal Worker Setup Script
# Works on: Linux (Ubuntu/Debian), macOS, and WSL
# Master IP: 10.12.100.193
# ============================================================================

set -e

MASTER_IP="10.12.100.193"
MASTER_PORT="8080"

echo ""
echo "============================================"
echo "  TSP Worker Setup (Linux/macOS/WSL)"
echo "============================================"
echo ""

# Detect OS
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    OS="linux"
    echo "Detected: Linux"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    OS="macos"
    echo "Detected: macOS"
else
    OS="linux"
    echo "Detected: Unknown (treating as Linux)"
fi

# ============================================================================
# Step 1: Install Ollama
# ============================================================================
echo ""
echo "[1/5] Installing Ollama..."
echo ""

if command -v ollama &> /dev/null; then
    echo "Ollama already installed: $(ollama --version)"
else
    echo "Downloading and installing Ollama..."
    curl -fsSL https://ollama.com/install.sh | sh
fi

# Start Ollama service
echo "Starting Ollama service..."
if [[ "$OS" == "linux" ]]; then
    sudo systemctl start ollama 2>/dev/null || ollama serve &
    sleep 3
else
    ollama serve &>/dev/null &
    sleep 3
fi

# ============================================================================
# Step 2: Pull required models
# ============================================================================
echo ""
echo "[2/5] Pulling AI models (this may take a while)..."
echo ""

echo "Pulling qwen2.5vl:7b (vision model ~4.7GB)..."
ollama pull qwen2.5vl:7b

echo "Pulling qwen2.5:7b (text model ~4.7GB)..."
ollama pull qwen2.5:7b

# ============================================================================
# Step 3: Install Python dependencies
# ============================================================================
echo ""
echo "[3/5] Installing Python dependencies..."
echo ""

if ! command -v python3 &> /dev/null; then
    echo "Installing Python3..."
    if [[ "$OS" == "linux" ]]; then
        sudo apt update && sudo apt install -y python3 python3-pip
    elif [[ "$OS" == "macos" ]]; then
        brew install python3
    fi
fi

# Download and install from requirements.txt
echo "Downloading requirements.txt from master..."
if curl -s --connect-timeout 5 "http://$MASTER_IP:$MASTER_PORT/requirements.txt" -o requirements.txt; then
    echo "Installing packages from requirements.txt..."
    pip3 install -r requirements.txt --quiet
else
    echo "[WARNING] Could not download requirements.txt, installing essential packages..."
    pip3 install flask requests pymupdf pillow chromadb plotly nbformat --quiet
fi

# ============================================================================
# Step 4: Download worker_server.py
# ============================================================================
echo ""
echo "[4/5] Downloading worker_server.py from master ($MASTER_IP)..."
echo ""

if curl -s --connect-timeout 5 "http://$MASTER_IP:$MASTER_PORT/worker_server.py" -o worker_server.py; then
    echo "Downloaded worker_server.py successfully!"
else
    echo "[WARNING] Could not download from master."
    echo "Make sure master is running: python3 -m http.server $MASTER_PORT"
    echo "You can manually copy worker_server.py to this folder."
fi

# ============================================================================
# Step 5: Configure Firewall
# ============================================================================
echo ""
echo "[5/5] Configuring firewall for port 5001..."
echo ""

if [[ "$OS" == "linux" ]]; then
    if command -v ufw &> /dev/null; then
        sudo ufw allow 5001/tcp 2>/dev/null || echo "UFW not active, skipping..."
    fi
    if command -v firewall-cmd &> /dev/null; then
        sudo firewall-cmd --permanent --add-port=5001/tcp 2>/dev/null || true
        sudo firewall-cmd --reload 2>/dev/null || true
    fi
fi

# ============================================================================
# Create start script
# ============================================================================
echo ""
echo "Creating start_worker.sh..."

cat > start_worker.sh << 'EOF'
#!/bin/bash
echo "Starting TSP Worker Server..."
echo "Press Ctrl+C to stop"
echo ""
python3 worker_server.py
EOF
chmod +x start_worker.sh

# ============================================================================
# Done!
# ============================================================================
MY_IP=$(hostname -I 2>/dev/null | awk '{print $1}' || echo "YOUR_IP")

echo ""
echo "============================================"
echo "  Setup Complete!"
echo "============================================"
echo ""
echo "To start the worker server:"
echo "  ./start_worker.sh"
echo "  OR"
echo "  python3 worker_server.py"
echo ""
echo "Worker will be available at:"
echo "  http://$MY_IP:5001"
echo ""
echo "Test with:"
echo "  curl http://localhost:5001/health"
echo ""
