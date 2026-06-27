/** PM2 config for Windows/Linux VPS production */
const path = require("node:path");

const root = __dirname;

module.exports = {
  apps: [
    {
      name: "shadow-agent",
      cwd: path.join(root, "apps", "web"),
      script: path.join(root, "apps", "web", "node_modules", "next", "dist", "bin", "next"),
      args: "start -H 0.0.0.0 -p 3000",
      interpreter: "node",
      env: {
        NODE_ENV: "production",
        PORT: "3000",
        HOSTNAME: "0.0.0.0",
        SHADOW_WORKSPACE: path.join(root, "workspace"),
        SHADOW_PROJECT_ROOT: root,
      },
      max_restarts: 10,
      restart_delay: 3000,
    },
  ],
};
