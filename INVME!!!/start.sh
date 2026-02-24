#!/bin/bash

# =============================================================================
# NextAI - Full Stack Startup Script
# Installs all dependencies and starts both FastAPI and Next.js servers
# =============================================================================

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Project root directory (using $HOME for dynamic path)
PROJECT_ROOT="$HOME/Desktop/NextAI"

# Verify project exists
if [ ! -d "$PROJECT_ROOT" ]; then
    echo -e "${RED}Error: Project directory not found at $PROJECT_ROOT${NC}"
    exit 1
fi

cd "$PROJECT_ROOT"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}   NextAI Full Stack Startup Script    ${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# -----------------------------------------------------------------------------
# Step 0: Kill existing servers
# -----------------------------------------------------------------------------
echo -e "${YELLOW}[0/4] Killing existing servers...${NC}"

# Kill any existing process on port 8000 (FastAPI)
if lsof -ti:8000 > /dev/null 2>&1; then
    echo "Killing existing process on port 8000..."
    kill -9 $(lsof -ti:8000) 2>/dev/null || true
    echo -e "${GREEN}✓ Port 8000 freed${NC}"
else
    echo -e "${GREEN}✓ Port 8000 is available${NC}"
fi

# Kill any existing process on port 3000 (Next.js)
if lsof -ti:3000 > /dev/null 2>&1; then
    echo "Killing existing process on port 3000..."
    kill -9 $(lsof -ti:3000) 2>/dev/null || true
    echo -e "${GREEN}✓ Port 3000 freed${NC}"
else
    echo -e "${GREEN}✓ Port 3000 is available${NC}"
fi

# Kill any running npm dev processes
pkill -f "npm run dev" 2>/dev/null || true
pkill -f "next dev" 2>/dev/null || true

# Kill any running Python server.py processes
pkill -f "python server.py" 2>/dev/null || true
pkill -f "python3 server.py" 2>/dev/null || true

echo -e "${GREEN}✓ Existing servers cleaned up${NC}"
echo ""

# -----------------------------------------------------------------------------
# Step 1: Check and install Node.js dependencies
# -----------------------------------------------------------------------------
echo -e "${YELLOW}[1/4] Installing Node.js dependencies...${NC}"

if ! command -v npm &> /dev/null; then
    echo -e "${RED}Error: npm is not installed. Please install Node.js first.${NC}"
    echo "Visit: https://nodejs.org/"
    exit 1
fi

npm install
echo -e "${GREEN}✓ Node.js dependencies installed${NC}"
echo ""

# -----------------------------------------------------------------------------
# Step 2: Setup Python virtual environment
# -----------------------------------------------------------------------------
echo -e "${YELLOW}[2/4] Setting up Python virtual environment...${NC}"

if ! command -v python3 &> /dev/null; then
    echo -e "${RED}Error: python3 is not installed. Please install Python 3.${NC}"
    exit 1
fi

VENV_DIR="$PROJECT_ROOT/model/venv"

# Always recreate venv if it's broken (check if pip works)
if [ -d "$VENV_DIR" ]; then
    if ! "$VENV_DIR/bin/python" --version > /dev/null 2>&1; then
        echo "Virtual environment is broken, recreating..."
        rm -rf "$VENV_DIR"
    fi
fi

if [ ! -d "$VENV_DIR" ]; then
    echo "Creating virtual environment..."
    python3 -m venv "$VENV_DIR"
    echo -e "${GREEN}✓ Virtual environment created${NC}"
else
    echo -e "${GREEN}✓ Virtual environment already exists${NC}"
fi

# Activate virtual environment
source "$VENV_DIR/bin/activate"
echo -e "${GREEN}✓ Virtual environment activated${NC}"
echo ""

# -----------------------------------------------------------------------------
# Step 3: Install Python dependencies
# -----------------------------------------------------------------------------
echo -e "${YELLOW}[3/4] Installing Python dependencies...${NC}"

# Use the venv's pip explicitly to avoid system pip issues
"$VENV_DIR/bin/pip" install --upgrade pip > /dev/null 2>&1
"$VENV_DIR/bin/pip" install -r "$PROJECT_ROOT/model/api/requirements.txt"
echo -e "${GREEN}✓ Python dependencies installed${NC}"
echo ""

# -----------------------------------------------------------------------------
# Step 4: Start both servers
# -----------------------------------------------------------------------------
echo -e "${YELLOW}[4/4] Starting servers...${NC}"
echo ""
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}Starting FastAPI server on port 8000...${NC}"
echo -e "${GREEN}Starting Next.js dev server on port 3000...${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop both servers${NC}"
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo -e "${YELLOW}Shutting down servers...${NC}"
    kill $FASTAPI_PID 2>/dev/null || true
    kill $NEXTJS_PID 2>/dev/null || true
    echo -e "${GREEN}✓ Servers stopped${NC}"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Start FastAPI server in background
cd "$PROJECT_ROOT/model/api"
"$VENV_DIR/bin/python" server.py &
FASTAPI_PID=$!
echo -e "${GREEN}✓ FastAPI server started (PID: $FASTAPI_PID)${NC}"

# Wait a moment for FastAPI to start
sleep 2

# Start Next.js dev server
cd "$PROJECT_ROOT"
npm run dev &
NEXTJS_PID=$!
echo -e "${GREEN}✓ Next.js dev server started (PID: $NEXTJS_PID)${NC}"

echo ""
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}Both servers are running!${NC}"
echo -e "${BLUE}----------------------------------------${NC}"
echo -e "  Frontend: ${GREEN}http://localhost:3000${NC}"
echo -e "  API Docs: ${GREEN}http://localhost:8000/docs${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Wait for both processes
wait $FASTAPI_PID $NEXTJS_PID
