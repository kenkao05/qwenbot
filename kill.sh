#!/bin/bash
# kill.sh — stops all QwenBot processes with extreme prejudice

PID_FILE="$HOME/.qwenbot.pid"
PROJECT_DIR="/home/netty/Documents/qwenbot"

echo "Stopping QwenBot..."

# 1. Broad pkill — target anything running node/vite/ollama related to our project
echo "Cleaning up processes..."

# Kill by project path (very effective for node/vite)
pkill -9 -f "$PROJECT_DIR" 2>/dev/null

# Specifically target common names in our stack
pkill -9 -f "server.js" 2>/dev/null
pkill -9 -f "vite" 2>/dev/null
pkill -9 -f "npm run dev" 2>/dev/null
pkill -9 -f "esbuild" 2>/dev/null

# Kill Ollama only if it was started by us (source PID_FILE to check)
if [ -f "$PID_FILE" ]; then
    source "$PID_FILE"
    if [ "$OLLAMA_PID" != "existing" ] && [ -n "$OLLAMA_PID" ]; then
        kill -9 "$OLLAMA_PID" 2>/dev/null
        echo "✓ Stopped Ollama (PID $OLLAMA_PID)"
    fi
    rm "$PID_FILE"
fi

# Final check for any listening ports
echo "Ensuring ports are clear..."
fuser -k 3001/tcp 2>/dev/null
fuser -k 5173/tcp 2>/dev/null
fuser -k 5174/tcp 2>/dev/null
fuser -k 5175/tcp 2>/dev/null

echo ""
echo "QwenBot fully stopped."
