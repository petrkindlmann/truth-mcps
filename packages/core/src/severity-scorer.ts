import type { Conflict, Surface } from "./types.js";

/**
 * Surface authority model.
 *
 * Higher authority = more trusted source for that type of information.
 * A conflict involving a high-authority surface is more severe.
 */
const SURFACE_AUTHORITY: Record<Surface["type"], number> = {
  pricing: 5, // Authoritative for prices, limits, plan names
  app: 4, // Authoritative for current features, UI
  docs: 3, // Authoritative for technical details
  helpcenter: 3, // Authoritative for how-to, but often stale
  changelog: 2, // Authoritative for change timing, but point-in-time
  marketing: 2, // Low authority for exact numbers
  other: 1,
};

/**
 * Re-scores conflict severity based on claim types, surface authority,
 * and conflict kind.
 *
 * Coverage gaps are always downgraded to "info" unless between
 * high-authority surfaces.
 */
export function scoreSeverity(
  conflict: Conflict,
  surfaceTypes?: Map<string, Surface["type"]>,
): Conflict["severity"] {
  const claimTypes = conflict.claims.map((c) => c.type);

  // Coverage gaps are informational by default
  if (conflict.kind === "coverage-gap") {
    // Only upgrade to warning if a high-authority surface is involved
    const authorities = conflict.claims.map((c) => {
      const sType = surfaceTypes?.get(c.surfaceUrl);
      return sType ? SURFACE_AUTHORITY[sType] : 1;
    });
    const maxAuth = Math.max(...authorities);
    return maxAuth >= 4 ? "warning" : "info";
  }

  // Contradictions: score by claim type
  if (claimTypes.includes("price") || claimTypes.includes("limit")) {
    return "critical";
  }

  if (claimTypes.includes("date")) {
    return "warning";
  }

  // Check surface authority for remaining contradictions
  const authorities = conflict.claims.map((c) => {
    const sType = surfaceTypes?.get(c.surfaceUrl);
    return sType ? SURFACE_AUTHORITY[sType] : 1;
  });
  const maxAuth = Math.max(...authorities);

  if (maxAuth >= 4) {
    return conflict.severity === "info" ? "warning" : conflict.severity;
  }

  return conflict.severity;
}
