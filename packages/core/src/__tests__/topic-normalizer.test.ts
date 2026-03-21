import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Claim } from "../types.js";

vi.mock("../llm.js", () => ({
  llm: vi.fn(),
  llmVision: vi.fn(),
}));

function makeClaim(overrides: Partial<Claim> = {}): Claim {
  return {
    id: `claim-${Math.random().toString(36).slice(2, 8)}`,
    surfaceUrl: "https://example.com/pricing",
    text: "Test claim",
    topic: "test-topic",
    type: "feature",
    confidence: 0.9,
    ...overrides,
  };
}

describe("normalizeTopicsGlobally", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("returns claims unchanged when there are 0 or 1 claims", async () => {
    const { normalizeTopicsGlobally } = await import("../topic-normalizer.js");

    expect(await normalizeTopicsGlobally([])).toEqual([]);

    const single = [makeClaim()];
    expect(await normalizeTopicsGlobally(single)).toEqual(single);
  });

  it("returns claims unchanged when there are <= 2 unique topics", async () => {
    const { normalizeTopicsGlobally } = await import("../topic-normalizer.js");

    const claims = [
      makeClaim({ topic: "pro-price" }),
      makeClaim({ topic: "pro-price", surfaceUrl: "https://example.com/docs" }),
    ];
    const result = await normalizeTopicsGlobally(claims);
    expect(result).toEqual(claims);
  });

  it("reassigns topics based on LLM response", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockResolvedValueOnce(
      JSON.stringify({
        assignments: [
          { claimIndex: 1, canonicalTopic: "pro-seats" },
          { claimIndex: 2, canonicalTopic: "pro-seats" },
        ],
      }),
    );

    const { normalizeTopicsGlobally } = await import("../topic-normalizer.js");

    const claims = [
      makeClaim({ topic: "pro-price", text: "$49/mo" }),
      makeClaim({ topic: "pro-plan-seats", text: "10 team members" }),
      makeClaim({
        topic: "professional-seat-limit",
        text: "Up to 10 collaborators",
        surfaceUrl: "https://example.com/docs",
      }),
    ];

    const result = await normalizeTopicsGlobally(claims);
    expect(result[0]!.topic).toBe("pro-price"); // unchanged
    // normalizeTopic converts "seats" → "users" via unit synonyms
    expect(result[1]!.topic).toBe("pro-users"); // reassigned + normalized
    expect(result[2]!.topic).toBe("pro-users"); // reassigned + normalized
  });

  it("falls back to original topics when LLM fails", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockRejectedValueOnce(new Error("LLM unavailable"));

    const { normalizeTopicsGlobally } = await import("../topic-normalizer.js");

    const claims = [
      makeClaim({ topic: "pro-price" }),
      makeClaim({ topic: "pro-seats" }),
      makeClaim({ topic: "pro-storage" }),
    ];

    const result = await normalizeTopicsGlobally(claims);
    // Original topics preserved on failure
    expect(result[0]!.topic).toBe("pro-price");
    expect(result[1]!.topic).toBe("pro-seats");
    expect(result[2]!.topic).toBe("pro-storage");
  });

  it("handles empty assignments response (all topics already good)", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockResolvedValueOnce(JSON.stringify({ assignments: [] }));

    const { normalizeTopicsGlobally } = await import("../topic-normalizer.js");

    const claims = [
      makeClaim({ topic: "pro-price" }),
      makeClaim({ topic: "pro-seats" }),
      makeClaim({ topic: "pro-storage" }),
    ];

    const result = await normalizeTopicsGlobally(claims);
    expect(result).toEqual(claims);
  });

  it("leaves claims beyond the 100-claim cap with original topics", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockResolvedValueOnce(
      JSON.stringify({
        assignments: [{ claimIndex: 0, canonicalTopic: "new-topic" }],
      }),
    );

    const { normalizeTopicsGlobally } = await import("../topic-normalizer.js");

    // Create 105 claims with 3+ unique topics
    const claims = Array.from({ length: 105 }, (_, i) =>
      makeClaim({ topic: `topic-${i % 5}`, text: `Claim ${i}` }),
    );

    const result = await normalizeTopicsGlobally(claims);
    // Claim at index 0 should be reassigned
    expect(result[0]!.topic).not.toBe("topic-0");
    // Claims at index >= 100 should keep original topics
    expect(result[100]!.topic).toBe("topic-0");
    expect(result[104]!.topic).toBe("topic-4");
  });

  it("applies normalizeTopic to reassigned topics", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockResolvedValueOnce(
      JSON.stringify({
        assignments: [{ claimIndex: 1, canonicalTopic: "Professional-Plan-Seats" }],
      }),
    );

    const { normalizeTopicsGlobally } = await import("../topic-normalizer.js");

    const claims = [
      makeClaim({ topic: "pro-price" }),
      makeClaim({ topic: "seat-limit" }),
      makeClaim({ topic: "pro-storage" }),
    ];

    const result = await normalizeTopicsGlobally(claims);
    // normalizeTopic lowercases, splits on hyphens, normalizes each segment
    // "Professional-Plan-Seats" → segments ["professional","plan","seats"]
    // "professional" → "pro" (plan alias), "plan" stays, "seats" → "users" (unit synonym)
    expect(result[1]!.topic).toBe("pro-plan-users");
  });
});
