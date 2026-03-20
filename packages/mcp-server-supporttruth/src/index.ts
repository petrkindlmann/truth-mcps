#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { closeBrowser } from "@truth-mcps/core";
import { registerTools } from "./tools.js";

const server = new McpServer({
  name: "supporttruth",
  version: "0.1.0",
});

registerTools(server);

// Graceful shutdown — close Playwright browser on exit
async function shutdown() {
  await closeBrowser();
  process.exit(0);
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

process.on("unhandledRejection", async (err) => {
  process.stderr.write(`Unhandled rejection: ${err instanceof Error ? err.message : String(err)}\n`);
  await closeBrowser();
  process.exit(1);
});

const transport = new StdioServerTransport();
await server.connect(transport);
