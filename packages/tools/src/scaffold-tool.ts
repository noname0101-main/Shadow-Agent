import fs from "node:fs/promises";
import path from "node:path";
import { tool } from "@openrouter/agent";
import { z } from "zod";
import { ensureWorkspaceExists, type ToolsConfig } from "./utils.js";

const projectTypes = ["web-app", "game", "script", "api", "react", "python-app"] as const;
type ProjectType = (typeof projectTypes)[number];

function getTemplate(
  type: ProjectType,
  name: string,
): Array<{ path: string; content: string }> {
  switch (type) {
    case "web-app":
      return [
        {
          path: "index.html",
          content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${name}</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div id="app">
    <header>
      <h1>${name}</h1>
      <p>A web app scaffolded by Shadow Agent</p>
    </header>
    <main id="content"></main>
  </div>
  <script src="app.js"></script>
</body>
</html>
`,
        },
        {
          path: "styles.css",
          content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: system-ui, sans-serif;
  background: #0f0f14;
  color: #e8e8f0;
  min-height: 100vh;
}
#app { max-width: 800px; margin: 0 auto; padding: 2rem; }
header { margin-bottom: 2rem; }
h1 { font-size: 2rem; margin-bottom: 0.5rem; }
p { color: #8888aa; }
button {
  background: #6366f1;
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
}
button:hover { background: #818cf8; }
`,
        },
        {
          path: "app.js",
          content: `const content = document.getElementById('content');
content.innerHTML = '<p>Ready to build ${name}!</p><button id="action">Click me</button>';
document.getElementById('action').addEventListener('click', () => {
  alert('Hello from ${name}!');
});
`,
        },
        {
          path: "package.json",
          content: JSON.stringify(
            {
              name: name.toLowerCase().replace(/\s+/g, "-"),
              version: "1.0.0",
              private: true,
              scripts: { start: "npx serve ." },
            },
            null,
            2,
          ),
        },
      ];

    case "game":
      return [
        {
          path: "index.html",
          content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${name}</title>
  <style>
    * { margin: 0; padding: 0; }
    body { background: #111; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
    canvas { border: 2px solid #6366f1; border-radius: 8px; }
    #score { position: fixed; top: 1rem; left: 50%; transform: translateX(-50%); color: #fff; font-family: monospace; font-size: 1.2rem; }
  </style>
</head>
<body>
  <div id="score">Score: 0</div>
  <canvas id="game" width="480" height="480"></canvas>
  <script src="game.js"></script>
</body>
</html>
`,
        },
        {
          path: "game.js",
          content: `const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');

let score = 0;
let player = { x: 220, y: 220, size: 40, speed: 4 };
let target = { x: 100, y: 100, size: 20 };

function spawnTarget() {
  target.x = Math.random() * (canvas.width - target.size);
  target.y = Math.random() * (canvas.height - target.size);
}

function update() {
  if (
    player.x < target.x + target.size &&
    player.x + player.size > target.x &&
    player.y < target.y + target.size &&
    player.y + player.size > target.y
  ) {
    score++;
    scoreEl.textContent = 'Score: ' + score;
    spawnTarget();
  }
}

function draw() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#6366f1';
  ctx.fillRect(player.x, player.y, player.size, player.size);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(target.x, target.y, target.size, target.size);
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp') player.y -= player.speed;
  if (e.key === 'ArrowDown') player.y += player.speed;
  if (e.key === 'ArrowLeft') player.x -= player.speed;
  if (e.key === 'ArrowRight') player.x += player.speed;
  player.x = Math.max(0, Math.min(canvas.width - player.size, player.x));
  player.y = Math.max(0, Math.min(canvas.height - player.size, player.y));
});

spawnTarget();
loop();
`,
        },
        {
          path: "README.md",
          content: `# ${name}

A canvas game scaffolded by Shadow Agent.

Open \`index.html\` in a browser. Use arrow keys to move the blue square and collect green targets.
`,
        },
      ];

    case "script":
      return [
        {
          path: "package.json",
          content: JSON.stringify(
            {
              name: name.toLowerCase().replace(/\s+/g, "-"),
              version: "1.0.0",
              type: "module",
              scripts: { start: "node index.js" },
            },
            null,
            2,
          ),
        },
        {
          path: "index.js",
          content: `#!/usr/bin/env node
/**
 * ${name} — Node.js script scaffolded by Shadow Agent
 */

const args = process.argv.slice(2);

function main() {
  console.log('${name} started');
  console.log('Arguments:', args.length ? args.join(', ') : '(none)');
  // Add your script logic here
}

main();
`,
        },
        {
          path: "script.py",
          content: `#!/usr/bin/env python3
"""${name} — Python script scaffolded by Shadow Agent"""

import sys


def main() -> None:
    args = sys.argv[1:]
    print("${name} started")
    print("Arguments:", ", ".join(args) if args else "(none)")
    # Add your script logic here


if __name__ == "__main__":
    main()
`,
        },
      ];

    case "api":
      return [
        {
          path: "package.json",
          content: JSON.stringify(
            {
              name: name.toLowerCase().replace(/\s+/g, "-"),
              version: "1.0.0",
              type: "module",
              scripts: { start: "node server.js", dev: "node --watch server.js" },
              dependencies: { express: "^4.21.2" },
            },
            null,
            2,
          ),
        },
        {
          path: "server.js",
          content: `import express from 'express';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ name: '${name}', status: 'ok', message: 'API running' });
});

app.get('/api/health', (req, res) => {
  res.json({ healthy: true, timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log('${name} API listening on http://localhost:' + PORT);
});
`,
        },
        {
          path: "README.md",
          content: `# ${name} API

Express API scaffolded by Shadow Agent.

\`\`\`bash
npm install
npm start
\`\`\`
`,
        },
      ];

    case "react":
      return [
        {
          path: "package.json",
          content: JSON.stringify(
            {
              name: name.toLowerCase().replace(/\s+/g, "-"),
              version: "1.0.0",
              private: true,
              type: "module",
              scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
              dependencies: { react: "^19.0.0", "react-dom": "^19.0.0" },
              devDependencies: { vite: "^6.0.0", "@vitejs/plugin-react": "^4.3.0" },
            },
            null,
            2,
          ),
        },
        {
          path: "vite.config.js",
          content: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
`,
        },
        {
          path: "index.html",
          content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${name}</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
</html>
`,
        },
        {
          path: "src/main.jsx",
          content: `import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(<App />);
`,
        },
        {
          path: "src/App.jsx",
          content: `import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <div className="app">
      <h1>${name}</h1>
      <p>React app scaffolded by Shadow Agent</p>
      <button onClick={() => setCount(c => c + 1)}>Count: {count}</button>
    </div>
  );
}
`,
        },
        {
          path: "src/index.css",
          content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, sans-serif; background: #0f0f14; color: #e8e8f0; min-height: 100vh; }
.app { max-width: 600px; margin: 0 auto; padding: 2rem; text-align: center; }
h1 { margin-bottom: 0.5rem; }
p { color: #8888aa; margin-bottom: 1.5rem; }
button { background: #6366f1; color: white; border: none; padding: 0.6rem 1.2rem; border-radius: 8px; cursor: pointer; font-size: 1rem; }
button:hover { background: #818cf8; }
`,
        },
      ];

    case "python-app":
      return [
        {
          path: "requirements.txt",
          content: "fastapi>=0.115.0\nuvicorn[standard]>=0.32.0\n",
        },
        {
          path: "main.py",
          content: `"""${name} — FastAPI app scaffolded by Shadow Agent"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="${name}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"name": "${name}", "status": "ok"}


@app.get("/api/health")
def health():
    return {"healthy": True}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
`,
        },
        {
          path: "README.md",
          content: `# ${name}

FastAPI app scaffolded by Shadow Agent.

\`\`\`bash
pip install -r requirements.txt
python main.py
\`\`\`

Open http://localhost:8000
`,
        },
      ];

    default: {
      const _exhaustive: never = type;
      throw new Error(`Unknown project type: ${_exhaustive}`);
    }
  }
}

export function createScaffoldTool(config: ToolsConfig) {
  ensureWorkspaceExists(config.workspaceRoot);

  return tool({
    name: "create_project",
    description:
      "Scaffold a new project. Types: web-app, game, script, api, react (Vite+React), python-app (FastAPI).",
    inputSchema: z.object({
      name: z.string().describe("Project name (used as folder name)"),
      type: z
        .enum(projectTypes)
        .describe("Project template type"),
      description: z
        .string()
        .optional()
        .describe("Optional project description"),
    }),
    execute: async ({ name, type, description }) => {
      const safeName = name.replace(/[^a-zA-Z0-9-_ ]/g, "").trim() || "project";
      const folderName = safeName.toLowerCase().replace(/\s+/g, "-");
      const projectDir = path.join(config.workspaceRoot, folderName);

      try {
        await fs.access(projectDir);
        throw new Error(`Project directory already exists: ${folderName}`);
      } catch (err) {
        if (err instanceof Error && err.message.includes("already exists")) {
          throw err;
        }
      }

      await fs.mkdir(projectDir, { recursive: true });
      const files = getTemplate(type, safeName);

      for (const file of files) {
        const filePath = path.join(projectDir, file.path);
        await fs.mkdir(path.dirname(filePath), { recursive: true });
        await fs.writeFile(filePath, file.content, "utf-8");
      }

      if (description) {
        await fs.writeFile(
          path.join(projectDir, "PROJECT.md"),
          `# ${safeName}\n\n${description}\n\nScaffolded by Shadow Agent.\n`,
          "utf-8",
        );
      }

      return {
        name: safeName,
        type,
        path: folderName,
        filesCreated: files.map((f) => f.path),
        message: `Created ${type} project "${safeName}" at workspace/${folderName}`,
      };
    },
  });
}
