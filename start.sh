#!/bin/bash
# start.sh — starts QwenBot in background and saves PIDs

PID_FILE="$HOME/.qwenbot.pid"

# 0. Kill any existing orphans first (fresh start)
echo "Cleaning up previous session..."
if [ -f "$PID_FILE" ] || pgrep -f "node server.js" > /dev/null || pgrep -f "vite" > /dev/null; then
    # Run the kill script if it exists, otherwise do a manual pkill
    if [ -f "kill.sh" ]; then
        bash kill.sh > /dev/null 2>&1
    else
        pkill -9 -f "node server.js" 2>/dev/null
        pkill -9 -f "vite" 2>/dev/null
    fi
    sleep 1
fi

echo "Starting QwenBot..."

# 1. Start Ollama if not running
if ! curl -s http://localhost:11434 > /dev/null; then
    echo "Starting Ollama..."
    nohup ollama serve > /dev/null 2>&1 &
    OLLAMA_PID=$!
    while ! curl -s http://localhost:11434 > /dev/null; do sleep 1; done
else
    OLLAMA_PID=$(pgrep -f "ollama serve" | head -n 1)
    [ -z "$OLLAMA_PID" ] && OLLAMA_PID="existing"
fi
echo "✓ Ollama running (PID $OLLAMA_PID)"

# 2. Start Backend Server
echo "Starting QwenBot server..."
cd ~/Documents/qwenbot
nohup node server.js > server.log 2>&1 &
SERVER_PID=$!
# Wait for server to be ready
while ! curl -s http://localhost:3001 > /dev/null; do sleep 0.5; done
echo "✓ QwenBot server started (PID $SERVER_PID)"

# 3. Start Vite (with strict port 5173)
echo "Starting Vite dev server..."
nohup npm run dev -- --port 5173 --strictPort --host 127.0.0.1 > vite.log 2>&1 &
VITE_PID=$!
# Wait for vite to be ready
while ! curl -s http://localhost:5173 > /dev/null; do sleep 1; done
echo "✓ Vite started (PID $VITE_PID)"

# 4. Save PIDs
cat <<EOF > "$PID_FILE"
OLLAMA_PID=$OLLAMA_PID
VITE_PID=$VITE_PID
SERVER_PID=$SERVER_PID
EOF

# 5. Open Browser
echo "Opening Brave at http://localhost:5173..."
nohup brave-browser http://localhost:5173 > /dev/null 2>&1 &

echo ""
echo "QwenBot is running in the background."
echo "Check server.log and vite.log for details."
echo "To stop everything: run qwenbot-kill or use the Stop button in the app."
