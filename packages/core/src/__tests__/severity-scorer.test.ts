import { describe, it, expect } from "vitest";
import { scoreSeverity } from "../severity-scorer.js";
import type { Conflict, Surface } from "../types.js";

function makeConflict(
  overrides: Partial<Conflict> & {
    claimTypes?: Conflict["claims"][0]["type"][];
    surfaceUrls?: string[];
  },
): Conflict {
  const claimTypes = overrides.claimTypes ?? ["feature", "feature"];
  const surfaceUrls = overrides.surfaceUrls ?? [
    "https://example.com/a",
    "https://example.com/b",
  ];

  return {
    id: "test-conflict-1",
    topic: "test-topic",
    severity: overrides.severity ?? "info",
    kind: overrides.kind ?? "contradiction",
    explanation: "Test explanation",
    recommendation: "Test recommendation",
    claims: claimTypes.map((type, i) => ({
      id: `claim-${i}`,
      surfaceUrl: surfaceUrls[i] ?? `https://example.com/${i}`,
      text: `Claim ${i}`,
      topic: "test-topic",
      type,
      confidence: 0.9,
    })),
  };
}

describe("scoreSeverity", () => {
  describe("price claims", () => {
    it("returns critical when any claim is a price", () => {
      const conflict = makeConflict({ claimTypes: ["price", "feature"] });
      expect(scoreSeverity(conflict)).toBe("critical");
    });

    it("returns critical for two price claims", () => {
      const conflict = makeConflict({ claimTypes: ["price", "price"] });
      expect(scoreSeverity(conflict)).toBe("critical");
    });
  });

  describe("limit claims", () => {
    it("returns critical when any claim is a limit", () => {
      const conflict = makeConflict({ claimTypes: ["limit", "feature"] });
      expect(scoreSeverity(conflict)).toBe("critical");
    });

    it("returns critical for two limit claims", () => {
      const conflict = makeConflict({ claimTypes: ["limit", "limit"] });
      expect(scoreSeverity(conflict)).toBe("critical");
    });
  });

  describe("date claims", () => {
    it("returns warning for date claims", () => {
      const conflict = makeConflict({ claimTypes: ["date", "feature"] });
      expect(scoreSeverity(conflict)).toBe("warning");
    });

    it("returns warning for two date claims", () => {
      const conflict = makeConflict({ claimTypes: ["date", "date"] });
      expect(scoreSeverity(conflict)).toBe("warning");
    });
  });

  describe("price/limit takes priority over date", () => {
    it("returns critical when both price and date claims exist", () => {
      const conflict = makeConflict({ claimTypes: ["price", "date"] });
      expect(scoreSeverity(conflict)).toBe("critical");
    });
  });

  describe("coverage gaps", () => {
    it("returns info by default for coverage gaps", () => {
      const conflict = makeConflict({
        kind: "coverage-gap",
        claimTypes: ["feature", "feature"],
      });
      expect(scoreSeverity(conflict)).toBe("info");
    });

    it("returns info when surfaces have low authority", () => {
      const conflict = makeConflict({
        kind: "coverage-gap",
        surfaceUrls: ["https://example.com/blog", "https://example.com/news"],
      });
      const surfaceTypes = new Map<string, Surface["type"]>([
        ["https://example.com/blog", "marketing"],
        ["https://example.com/news", "marketing"],
      ]);
      expect(scoreSeverity(conflict, surfaceTypes)).toBe("info");
    });

    it("returns warning when a high-authority surface is involved (pricing)", () => {
      const conflict = makeConflict({
        kind: "coverage-gap",
        surfaceUrls: [
          "https://example.com/pricing",
          "https://example.com/blog",
        ],
      });
      const surfaceTypes = new Map<string, Surface["type"]>([
        ["https://example.com/pricing", "pricing"],
        ["https://example.com/blog", "marketing"],
      ]);
      expect(scoreSeverity(conflict, surfaceTypes)).toBe("warning");
    });

    it("returns warning when a high-authority surface is involved (app)", () => {
      const conflict = makeConflict({
        kind: "coverage-gap",
        surfaceUrls: ["https://app.example.com", "https://example.com/docs"],
      });
      const surfaceTypes = new Map<string, Surface["type"]>([
        ["https://app.example.com", "app"],
        ["https://example.com/docs", "docs"],
      ]);
      expect(scoreSeverity(conflict, surfaceTypes)).toBe("warning");
    });

    it("returns info when no surfaceTypes map is provided", () => {
      const conflict = makeConflict({ kind: "coverage-gap" });
      expect(scoreSeverity(conflict)).toBe("info");
    });
  });

  describe("surface authority for non-price/limit/date contradictions", () => {
    it("upgrades info to warning when high-authority surface is involved", () => {
      const conflict = makeConflict({
        severity: "info",
        claimTypes: ["feature", "feature"],
        surfaceUrls: [
          "https://example.com/pricing",
          "https://example.com/blog",
        ],
      });
      const surfaceTypes = new Map<string, Surface["type"]>([
        ["https://example.com/pricing", "pricing"],
        ["https://example.com/blog", "marketing"],
      ]);
      expect(scoreSeverity(conflict, surfaceTypes)).toBe("warning");
    });

    it("preserves existing severity when no high-authority surface", () => {
      const conflict = makeConflict({
        severity: "warning",
        claimTypes: ["feature", "feature"],
        surfaceUrls: [
          "https://example.com/blog",
          "https://example.com/changelog",
        ],
      });
      const surfaceTypes = new Map<string, Surface["type"]>([
        ["https://example.com/blog", "marketing"],
        ["https://example.com/changelog", "changelog"],
      ]);
      expect(scoreSeverity(conflict, surfaceTypes)).toBe("warning");
    });

    it("defaults to authority 1 when surface URL not in map", () => {
      const conflict = makeConflict({
        severity: "info",
        claimTypes: ["feature", "feature"],
        surfaceUrls: [
          "https://example.com/unknown",
          "https://example.com/other",
        ],
      });
      const surfaceTypes = new Map<string, Surface["type"]>();
      expect(scoreSeverity(conflict, surfaceTypes)).toBe("info");
    });
  });
});
