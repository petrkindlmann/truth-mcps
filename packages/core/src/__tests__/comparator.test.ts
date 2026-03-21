import { describe, it, expect } from "vitest";
import { compareClaimsDeterministically } from "../comparator.js";
import type { Claim } from "../types.js";

function makeClaim(overrides: Partial<Claim> & { text: string; type: Claim["type"] }): Claim {
  return {
    id: "test_1",
    surfaceUrl: "https://example.com",
    topic: "test-topic",
    confidence: 1,
    ...overrides,
  };
}

describe("compareClaimsDeterministically", () => {
  it("returns equivalent for two identical claim texts", () => {
    const a = makeClaim({ text: "10 users included", type: "limit" });
    const b = makeClaim({ text: "10 users included", type: "limit", surfaceUrl: "https://other.com" });
    const result = compareClaimsDeterministically(a, b);
    expect(result).not.toBeNull();
    expect(result!.equivalent).toBe(true);
  });

  it("returns equivalent for same price after normalization ($49/mo vs $49/month)", () => {
    const a = makeClaim({ text: "$49/mo", type: "price" });
    const b = makeClaim({ text: "$49/month", type: "price", surfaceUrl: "https://other.com" });
    const result = compareClaimsDeterministically(a, b);
    expect(result).not.toBeNull();
    expect(result!.equivalent).toBe(true);
  });

  it("returns equivalent for same limit after normalization (10,000 vs 10K)", () => {
    const a = makeClaim({ text: "10,000 api calls", type: "limit" });
    const b = makeClaim({ text: "10K api calls", type: "limit", surfaceUrl: "https://other.com" });
    const result = compareClaimsDeterministically(a, b);
    expect(result).not.toBeNull();
    expect(result!.equivalent).toBe(true);
  });

  it("returns null for different billing periods (needs LLM)", () => {
    const a = makeClaim({ text: "$49/month", type: "price" });
    const b = makeClaim({ text: "$490/year", type: "price", surfaceUrl: "https://other.com" });
    const result = compareClaimsDeterministically(a, b);
    expect(result).toBeNull();
  });

  it("returns null for different numbers (10 vs 15)", () => {
    const a = makeClaim({ text: "10 users", type: "limit" });
    const b = makeClaim({ text: "15 users", type: "limit", surfaceUrl: "https://other.com" });
    const result = compareClaimsDeterministically(a, b);
    expect(result).toBeNull();
  });

  it("returns null for different claim types", () => {
    const a = makeClaim({ text: "$49/month", type: "price" });
    const b = makeClaim({ text: "SSO included", type: "feature", surfaceUrl: "https://other.com" });
    const result = compareClaimsDeterministically(a, b);
    expect(result).toBeNull();
  });

  it("returns null when limit claims have different number counts", () => {
    const a = makeClaim({ type: "limit", text: "1000 requests per 10 seconds" });
    const b = makeClaim({ type: "limit", text: "1000 requests per 60 seconds" });
    expect(compareClaimsDeterministically(a, b)).toBeNull();
  });

  it("returns equivalent when limit claims have matching multiple numbers", () => {
    const a = makeClaim({ type: "limit", text: "1000 requests per 60 seconds" });
    const b = makeClaim({ type: "limit", text: "1,000 requests per 60 seconds" });
    const result = compareClaimsDeterministically(a, b);
    expect(result).not.toBeNull();
    expect(result!.equivalent).toBe(true);
  });
});
