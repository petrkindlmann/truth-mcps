#!/usr/bin/env node

/**
 * Bundles each MCP server into a single file with @truth-mcps/core inlined.
 * External dependencies (playwright, @anthropic-ai/sdk, etc.) are not bundled.
 */

import { build } from "esbuild";
import { readFileSync } from "fs";

const servers = [
  "mcp-server-launchlint",
  "mcp-server-demodrift",
  "mcp-server-plantruth",
  "mcp-server-supporttruth",
];

// These are npm packages the user must have installed — don't bundle them
const external = [
  "playwright",
  "@anthropic-ai/sdk",
  "@modelcontextprotocol/sdk",
  "@modelcontextprotocol/sdk/*",
  "zod",
  "openai",
  "stripe",
];

for (const server of servers) {
  const entryPoint = `packages/${server}/src/index.ts`;

  await build({
    entryPoints: [entryPoint],
    bundle: true,
    platform: "node",
    target: "node18",
    format: "esm",
    outfile: `packages/${server}/dist/index.js`,
    external,
    sourcemap: true,
    // Resolve workspace packages
    alias: {
      "@truth-mcps/core": "./packages/core/src/index.ts",
    },
  });

  console.log(`Bundled ${server}`);
}

console.log("All servers bundled.");
