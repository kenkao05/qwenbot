# QwenBot

![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7.3-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.2-06B6D4?logo=tailwind-css&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-Local_AI-white?logo=ollama)
![License](https://img.shields.io/badge/License-MIT-green)

**A professional, local-first AI assistant designed for developers — bridging the gap between browser-based chat and the local filesystem.**

---

## Features

- **Local AI Engine** — Powered by Ollama for maximum privacy and zero API costs
- **Workspaces & Folders** — Organise conversations into a nested tree with drag-and-drop support
- **Filesystem Bridge** — Integrated Node.js backend saves code blocks directly to `~/Documents/qwenbot-exports/`
- **Dynamic Model Switching** — Auto-detects all installed Ollama models, swap mid-chat with one click
- **Deep Search** — Search across both chat titles and message content in real time
- **Developer UX**
  - Full Markdown rendering with syntax highlighting for 10+ languages
  - One-click Save to Laptop, Download, or Copy on every code block
  - Animated word-by-word streaming responses and typing indicators
  - Auto-resize input, Shift+Enter for new lines
- **Power User Controls**
  - Customisable system prompt to define persistent AI behaviour and environment context
  - Rebindable keyboard shortcuts for new chats and global search
  - Settings modal with glassmorphism design
- **Export Engine** — Download any conversation as `.md` or `.json`
- **Process Management** — Custom shell scripts manage the full lifecycle of all services

---

## Demo / Screenshot

> Add a screenshot of the QwenBot workspace here

---

## Prerequisites

- **Node.js** v20 or higher — [nodejs.org](https://nodejs.org)
- **Ollama** — [ollama.com](https://ollama.com)
- **A local model** — pull one before starting:
  ```bash
  ollama pull qwen2.5:3b
  ```
- **Browser** — Brave recommended, any modern browser works

---

## Installation

```bash
# Clone the repository
git clone https://github.com/kenkao05/qwenbot.git
cd qwenbot

# Install dependencies
npm install
```

---

## Quick Start

```bash
./start.sh
```

That's it. This script automatically:
1. Starts Ollama if not already running
2. Starts the background filesystem server on port 3001
3. Starts the Vite dev server on port 5173
4. Opens the app in your browser

All processes run in the background — you can close the terminal after it starts.

To stop everything:

```bash
./kill.sh
```

Or click the **⏹ Stop QwenBot** button inside the app.

---

## Usage

### Orchestration

```bash
./start.sh    # start everything
./kill.sh     # stop everything
```

Optionally add global aliases to `~/.bashrc`:

```bash
alias qwenbot-run="~/path/to/qwenbot/start.sh"
alias qwenbot-kill="~/path/to/qwenbot/kill.sh"
```

### Model Switcher

Use the dropdown in the top bar to switch between any locally installed Ollama model. The list is fetched live — pull a new model and click refresh to see it appear immediately.

```bash
ollama pull qwen2.5:7b    # adds to dropdown automatically
ollama rm qwen2.5:7b      # remove when done to free space
```

### Saving Code

Every code block has three buttons in its header:

| Button | Action |
|---|---|
| 💾 Save | Saves directly to `~/Documents/qwenbot-exports/[date]/filename` |
| ⬇ Download | Downloads via browser |
| Copy | Copies to clipboard |

File extension is auto-detected from the language label (`markdown` → `.md`, `python` → `.py`, `bash` → `.sh` etc.). Filename is auto-generated from the first line of the code block content.

### Exporting Chats

Click **Export** in the top bar to download the full conversation as:
- `.md` — clean readable markdown
- `.json` — raw data backup

### Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + L` | New chat |
| `Ctrl + /` | Focus search |
| `Esc` | Focus chat input |

All shortcuts are rebindable in **Settings** (bottom of sidebar).

### System Prompt

Open Settings to write a persistent system prompt — describe your OS, hardware, tools, or any context you want the AI to carry into every conversation.

---

## Project Structure

```
qwenbot/
├── start.sh              ← starts Ollama, backend, Vite, opens browser
├── kill.sh               ← cleanly stops all background processes by PID
├── server.js             ← Express server for local filesystem access (port 3001)
├── src/
│   ├── App.jsx           ← root component, global state, keyboard shortcuts
│   ├── index.css         ← Tailwind v4 config and custom scrollbar styles
│   ├── components/
│   │   ├── Sidebar.jsx       ← chat list, folders, search, drag-and-drop
│   │   ├── ChatFolder.jsx    ← collapsible folder with chats inside
│   │   ├── ChatListItem.jsx  ← single chat row with rename and delete
│   │   ├── ChatWindow.jsx    ← message area, streaming, auto-scroll
│   │   ├── ChatMessage.jsx   ← message bubble, markdown, code blocks, actions
│   │   ├── ChatInput.jsx     ← auto-resize textarea, send button, char counter
│   │   ├── ModelSelector.jsx ← live Ollama model dropdown with refresh
│   │   ├── SearchBar.jsx     ← real-time search across all chats
│   │   ├── TopBar.jsx        ← model selector, export menu, stop button
│   │   └── SettingsModal.jsx ← shortcuts, system prompt, glassmorphism UI
│   ├── hooks/
│   │   ├── useChats.js       ← chat CRUD, auto-title generation, localStorage sync
│   │   └── useFolders.js     ← folder CRUD, collapse state, localStorage sync
│   └── utils/
│       ├── ollama.js         ← streaming API bridge, model list fetcher
│       ├── storage.js        ← localStorage read/write helpers
│       └── export.js         ← saveToLaptop() via Express backend
└── package.json
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7 |
| Styling | Tailwind CSS 4, @tailwindcss/typography |
| Backend | Node.js, Express 5 |
| AI | Ollama (local API at localhost:11434) |
| Markdown | react-markdown, highlight.js |
| State | React Hooks, localStorage |
| IDs | uuid |

---

## License

Distributed under the MIT License.

Author: [kenkao05](https://github.com/kenkao05)
