/** @type {import('next').NextConfig} */
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig = {
  serverExternalPackages: [
    "@shadow-agent/core",
    "@shadow-agent/tools",
    "@openrouter/agent",
    "@openrouter/sdk",
    "dotenv",
  ],
  outputFileTracingRoot: path.join(__dirname, "../.."),
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        child_process: false,
      };
    }
    return config;
  },
};

export default nextConfig;
