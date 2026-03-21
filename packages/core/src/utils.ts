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

export type ImageMediaType = "image/jpeg" | "image/png" | "image/gif" | "image/webp";

/**
 * Detect image media type from buffer magic bytes.
 * Falls back to "image/png" if unrecognized.
 */
export function detectImageMediaType(buf: Buffer): ImageMediaType {
  if (buf.length < 4) return "image/png";

  // PNG: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return "image/png";
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // GIF: 47 49 46 38
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return "image/gif";
  }
  // WebP: 52 49 46 46 ... 57 45 42 50
  if (
    buf.length >= 12 &&
    buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
    buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50
  ) {
    return "image/webp";
  }

  return "image/png"; // fallback
}

/**
 * Parse content-type header to an Anthropic-compatible image media type.
 */
export function parseImageContentType(contentType: string): ImageMediaType {
  const ct = contentType.toLowerCase();
  if (ct.includes("jpeg") || ct.includes("jpg")) return "image/jpeg";
  if (ct.includes("webp")) return "image/webp";
  if (ct.includes("gif")) return "image/gif";
  if (ct.includes("png")) return "image/png";
  return "image/png"; // fallback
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

  // Block private IPv4 ranges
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

  // Block private IPv6 ranges
  // Strip brackets from IPv6 hostnames (e.g., "[::1]" → "::1")
  const bareHost = hostname.replace(/^\[|\]$/g, "");
  if (
    bareHost.startsWith("fc") || bareHost.startsWith("fd") || // fc00::/7 unique local
    bareHost.startsWith("fe80") || // fe80::/10 link-local
    bareHost.startsWith("::ffff:10.") || // ::ffff:10.x.x.x mapped IPv4
    bareHost.startsWith("::ffff:172.") || // ::ffff:172.x.x.x mapped IPv4
    bareHost.startsWith("::ffff:192.168.") || // ::ffff:192.168.x.x mapped IPv4
    bareHost.startsWith("::ffff:169.254.") || // ::ffff:169.254.x.x mapped IPv4
    bareHost.startsWith("::ffff:127.") // ::ffff:127.x.x.x mapped IPv4 loopback
  ) {
    throw new Error(`Blocked request to private IPv6 address: ${urlStr}`);
  }
}
