# jcode-web-ui ⚡

> High-performance Next.js control UI and live agent telemetry dashboard for **jcode**—the ultra-fast Rust AI agent harness.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4)](https://tailwindcss.com/)

---

## 🌟 Overview

`jcode-web-ui` provides real-time control, visual diff inspection, sub-agent telemetry streaming, and configuration management for local `jcode daemon` processes. Built with Next.js 15 App Router, React 19, TypeScript, and WebSockets, it gives developers full parity with advanced agent control systems in a lightweight (<30MB client footprint) dark-mode web application.

## 🏗️ Architecture

```
                                 +------------------------+
                                 |  Next.js 15 Web UI     |
                                 |  (React 19 App Router) |
                                 +-----------+------------+
                                             |
                     +-----------------------+-----------------------+
                     | Real-Time WebSocket   | Local API Endpoints   |
                     | (ws://localhost:8080) | (/api/daemon, etc.)   |
                     +-----------+-----------+-----------+-----------+
                                 |                       |
                                 v                       v
                      +---------------------+ +----------------------+
                      | Jcode Rust Daemon   | | Workspace Config     |
                      | Swarm / MCP Engine  | | (.jcode/*.json)      |
                      +---------------------+ +----------------------+
```

---

## ✨ Core Features

- **⚡ System Health Bar**: Live TCP/WebSocket connection tracker, process memory footprint telemetry, instant model switcher, and one-click "Wake Engine" background daemon launcher.
- **🛰️ Live Telemetry Stream**: Real-time worker activity cards for sub-agent swarms, Supabase MCP SQL query logs with execution timing, and Playwright headless test output feeds.
- **🔍 Visual Git Diff Viewer**: Interactive side-by-side / inline syntax-highlighted git diff review tool powered by `diff2html` for verifying agent code modifications before applying.
- **📁 Workspace & Session Explorer**: Multi-session management, quick session switching, workspace file tree navigation with code previewing, and session export capabilities.
- **🛠️ Config Modals**: Graphical visual editors for `mcp.json` (Supabase URL/Key, Playwright flags) and LLM API keys (DeepSeek, Claude, Gemini, Ollama).
- **🔄 Auto Demo Fallback**: Gracefully streams simulated telemetry events when running without an active background daemon, allowing zero-setup interface testing.

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js 20+ installed
- `npm` or `pnpm`

### Installation & Run

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev

# 3. Open in browser
# Open http://localhost:3000
```

### Building for Production

```bash
# Build the production application
npm run build

# Start production server
npm run start
```

---

## ⚙️ Background Daemon Auto-Wake

When the `jcode daemon` is offline, clicking **⚡ Wake Engine** in the UI header automatically triggers the server endpoint `/api/daemon` to spawn the background daemon process:

```bash
jcode daemon
```

If `jcode` is not installed on the system PATH, the interface operates seamlessly in **Demo Mode**, providing full simulation of sub-agent activity, MCP logs, and diff generation.

---

## 📂 Configuration Storage

Local configurations and active session state are automatically stored under the workspace `.jcode/` directory:
- `.jcode/sessions.json`: Chat history and session state.
- `.jcode/mcp.json`: Supabase & Playwright MCP integration configuration.
- `.jcode/settings.json`: Active model, custom endpoints, and API key configurations.

---

## 🤝 Contributing

Contributions are welcome! Please follow these rules:
1. Ensure all code is strictly typed with TypeScript.
2. Run `npm run build` and `npm run lint` before submitting PRs.
3. Keep frontend client bundle lightweight (<30MB).

---

## 📄 License

Distributed under the [MIT License](LICENSE). Author: **Mubtasim Munim**.
