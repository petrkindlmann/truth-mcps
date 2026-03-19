import { randomUUID } from "node:crypto";

/**
 * Extracts JSON from an LLM response, handling:
 * - Raw JSON
 * - Markdown code fences (```json ... ```)
 * - Preamble text before the JSON/fence
 */
export function cleanJsonResponse(text: string): string {
  const trimmed = text.trim();

  // Try to find a JSON code fence anywhere in the response
  const fenceMatch = trimmed.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
  if (fenceMatch) {
    return fenceMatch[1]!.trim();
  }

  // Try to find raw JSON object or array
  const jsonStart = trimmed.search(/[\[{]/);
  if (jsonStart >= 0) {
    // Find the matching closing bracket
    const startChar = trimmed[jsonStart]!;
    const endChar = startChar === "{" ? "}" : "]";
    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let i = jsonStart; i < trimmed.length; i++) {
      const ch = trimmed[i]!;

      if (escaped) {
        escaped = false;
        continue;
      }

      if (ch === "\\") {
        escaped = true;
        continue;
      }

      if (ch === '"') {
        inString = !inString;
        continue;
      }

      if (inString) continue;

      if (ch === startChar) depth++;
      if (ch === endChar) {
        depth--;
        if (depth === 0) {
          return trimmed.slice(jsonStart, i + 1);
        }
      }
    }
  }

  // Fallback: return as-is and let JSON.parse throw a clear error
  return trimmed;
}

export function generateId(prefix: string): string {
  return `${prefix}_${randomUUID().slice(0, 8)}`;
}

/**
 * Validates a URL is safe to fetch server-side (no SSRF).
 * Allows only http/https, rejects private IPs, localhost, and metadata endpoints.
 */
export function validateUrlForFetch(urlStr: string): void {
  let url: URL;
  try {
    url = new URL(urlStr);
  } catch {
    throw new Error(`Invalid URL: ${urlStr}`);
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(
      `Unsupported protocol: ${url.protocol} — only http/https allowed`,
    );
  }

  const hostname = url.hostname.toLowerCase();

  // Block localhost
  if (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "::1" ||
    hostname === "0.0.0.0"
  ) {
    throw new Error(`Blocked request to localhost: ${urlStr}`);
  }

  // Block private IP ranges
  const parts = hostname.split(".").map(Number);
  if (parts.length === 4 && parts.every((p) => !isNaN(p))) {
    const [a, b] = parts as [number, number, number, number];
    if (
      a === 10 || // 10.0.0.0/8
      (a === 172 && b >= 16 && b <= 31) || // 172.16.0.0/12
      (a === 192 && b === 168) || // 192.168.0.0/16
      (a === 169 && b === 254) // 169.254.0.0/16 (link-local / cloud metadata)
    ) {
      throw new Error(`Blocked request to private IP: ${urlStr}`);
    }
  }
}
