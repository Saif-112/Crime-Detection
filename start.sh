#!/bin/bash
# Quick-start both backend and frontend

echo "Starting SentinelAI Crime Detection System..."
echo "Patent 202531015187A"
echo ""

# Backend
cd "$(dirname "$0")/backend"
echo "[1/2] Starting FastAPI backend on :8000"
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

# Frontend
cd "../frontend"
echo "[2/2] Starting Vite frontend on :5173"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "  Backend: http://localhost:8000/docs"
echo "  Frontend: http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop both servers."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT INT
wait
