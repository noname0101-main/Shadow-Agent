# Shadow Agent

**Shadow Agent** is a full AI coding agent. It can read and write code, run shell commands, search files, and scaffold complete scripts, games, apps, and web applications.

Shadow Agent always identifies as **Shadow Agent** — never as Claude, GPT, or any other name.

## Features

- Multi-model AI with multi-turn tool calling
- **CLI** — interactive REPL or single-shot prompts
- **Web UI** — marketing site + streaming chat with live tool call visualization
- **Tools**: read/write/edit/delete/copy files, grep, glob, run commands, scaffold projects, **web fetch**, **git status/diff/log**, **workspace analysis**
- **Project templates**: web-app, game, script, api, **react** (Vite), **python-app** (FastAPI)
- **Models**: Claude Opus 4.8, Sonnet 4.6, GPT-5.4, Gemini 3.1, DeepSeek V3.2, and more

## Prerequisites

- Node.js 20+
- pnpm 10+
- API key in `.env` (`OPENROUTER_API_KEY`)

## Setup

```bash
# Install dependencies
pnpm install

# Configure environment
cp .env.example .env
# Edit .env and set OPENROUTER_API_KEY
```

## Usage

### Web UI

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) for the marketing site, or [http://localhost:3000/chat](http://localhost:3000/chat) to chat directly.

### CLI

```bash
# Interactive mode
pnpm shadow-agent

# Single prompt (only copy the quoted text)
pnpm shadow-agent "Build a snake game in HTML"

# Options
pnpm shadow-agent --model anthropic/claude-opus-4.8 --workspace ./my-project
pnpm shadow-agent --session <session-id> "Continue the todo app"
```

On Windows/PowerShell, do not paste inline `# comments` after the command — they may be passed as extra arguments.

## Workspace

All file and shell operations run inside the `workspace/` directory by default. Shadow Agent builds projects there.

Example prompts:

- *"Create a todo web app"*
- *"Build a snake game"*
- *"Write a Node.js script that reads CSV files"*
- *"Scaffold an Express API with health endpoint"*

## Project Structure

```
Shadow Agent/
├── packages/
│   ├── core/     # Agent engine, system prompt, sessions
│   ├── tools/    # File, shell, search, scaffold tools
│   └── cli/      # Terminal interface
├── apps/
│   └── web/      # Next.js chat UI
└── workspace/    # Agent working directory
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENROUTER_API_KEY` | API key | (required) |
| `DEFAULT_MODEL` | Model ID | `anthropic/claude-opus-4.8` |
| `SHADOW_WORKSPACE` | Workspace path | `./workspace` |
| `MAX_AGENT_STEPS` | Max tool loop steps | `25` |

## Build

```bash
pnpm build
```

## Deploy to VPS (Windows, uden SSH)

Ingen filoverførsel via SSH/scp. Brug **Remote Desktop** eller **Git**.

### Metode A — Zip via RDP (nemmest)

**På din PC:**

```powershell
pnpm vps:package
```

Det laver `release/shadow-agent.zip`.

**På VPS (RDP til 45.65.112.239):**

```powershell
Expand-Archive C:\shadow-agent.zip C:\shadow-agent -Force
# Kopiér .env fra din PC til C:\shadow-agent\.env (RDP copy/paste)
cd C:\shadow-agent
powershell -ExecutionPolicy Bypass -File .\scripts\setup-windows-vps.ps1
```

**Opdater senere på VPS:**

```powershell
cd C:\shadow-agent
powershell -ExecutionPolicy Bypass -File .\scripts\update-windows-vps.ps1
```

### Metode B — Git (anbefalet til opdateringer)

Se **`VPS-SETUP.md`** — copy-paste besked til dig selv med alle kommandoer.

**På VPS (første gang):**

```powershell
git clone https://github.com/noname0101-main/Shadow-Agent.git C:\shadow-agent
cd C:\shadow-agent
powershell -ExecutionPolicy Bypass -File .\install-vps.ps1
```

Udfyld `OPENROUTER_API_KEY` i `.env` når scriptet beder om det, og kør `install-vps.ps1` igen.

**Web UI:** http://45.65.112.239:3000/chat

**PM2 på VPS:**

```powershell
pm2 list
pm2 logs shadow-agent
pm2 restart shadow-agent
```

## License

Private — Shadow Agent
