#!/bin/bash
# Technical Write-up Assistant - Local Launcher

set -e

echo "🚀 Starting Technical Write-up Assistant..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env exists
if [ ! -f .env ]; then
    echo "${YELLOW}⚠️  .env file not found!${NC}"
    echo "Creating .env from template..."
    cp .env.example .env
    echo "${YELLOW}📝 Please edit .env and add your ANTHROPIC_API_KEY${NC}"
    echo "Then run this script again."
    exit 1
fi

# Check if ANTHROPIC_API_KEY is set
if ! grep -q "ANTHROPIC_API_KEY=sk-" .env; then
    echo "${YELLOW}⚠️  ANTHROPIC_API_KEY not configured in .env${NC}"
    echo "Please add your API key to .env and run again."
    exit 1
fi

echo "${GREEN}✓ Configuration found${NC}"
echo ""

# Start backend
echo "${BLUE}Starting Backend (FastAPI)...${NC}"
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python -m venv venv
fi

source venv/bin/activate
pip install -q -r requirements.txt

echo "${GREEN}✓ Backend dependencies installed${NC}"

# Start frontend
echo "${BLUE}Installing Frontend dependencies...${NC}"
cd frontend
npm install -q
cd ..

echo "${GREEN}✓ Frontend dependencies installed${NC}"
echo ""

echo "${GREEN}✅ All dependencies ready!${NC}"
echo ""
echo "${YELLOW}Starting services...${NC}"
echo ""
echo "📌 Run in separate terminals:"
echo ""
echo "${BLUE}Terminal 1 - Backend:${NC}"
echo "  source venv/bin/activate"
echo "  python -m uvicorn backend.main:app --reload"
echo ""
echo "${BLUE}Terminal 2 - Frontend:${NC}"
echo "  cd frontend"
echo "  npm run dev"
echo ""
echo "${GREEN}Then open: http://localhost:3000${NC}"
echo ""
echo "Check health: ${BLUE}curl http://localhost:8000/api/health${NC}"
