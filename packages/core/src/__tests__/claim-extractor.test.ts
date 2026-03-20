import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Surface } from "../types.js";

vi.mock("../llm.js", () => ({
  llm: vi.fn(),
  llmVision: vi.fn(),
}));

function makeSurface(overrides?: Partial<Surface>): Surface {
  return {
    url: "https://example.com/pricing",
    type: "pricing",
    title: "Pricing - Example",
    crawledAt: new Date().toISOString(),
    rawText: "Pro plan: $49/month, 10 seats included, SSO available",
    rawHtml: "<html><body>Pro plan pricing</body></html>",
    ...overrides,
  };
}

describe("extractClaims", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("extracts claims from a surface with valid LLM response", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockResolvedValueOnce(
      JSON.stringify({
        claims: [
          {
            text: "$49/month",
            topic: "pro-plan-price",
            type: "price",
            confidence: 0.95,
            subject: "Pro plan",
            speaker: "company",
            temporal_context: "current",
            billing_period: "monthly",
            source_section: "pricing table",
          },
          {
            text: "10 seats included",
            topic: "pro-plan-seats",
            type: "limit",
            confidence: 0.9,
            subject: "Pro plan",
            speaker: "company",
            temporal_context: "current",
            source_section: "pricing table",
          },
        ],
      }),
    );

    const { extractClaims } = await import("../claim-extractor.js");
    const surface = makeSurface();
    const claims = await extractClaims(surface);

    expect(claims).toHaveLength(2);
    expect(claims[0]!.text).toBe("$49/month");
    expect(claims[0]!.topic).toBe("pro-plan-price");
    expect(claims[0]!.type).toBe("price");
    expect(claims[0]!.surfaceUrl).toBe("https://example.com/pricing");
    expect(claims[0]!.qualifiers?.billingPeriod).toBe("monthly");
    expect(claims[1]!.text).toBe("10 seats included");
    expect(claims[1]!.type).toBe("limit");
  });

  it("filters out competitor claims (speaker !== company)", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockResolvedValueOnce(
      JSON.stringify({
        claims: [
          {
            text: "$49/month",
            topic: "pro-plan-price",
            type: "price",
            confidence: 0.95,
            speaker: "company",
            temporal_context: "current",
          },
          {
            text: "Competitor charges $99/month",
            topic: "competitor-price",
            type: "price",
            confidence: 0.8,
            speaker: "competitor",
            temporal_context: "current",
          },
          {
            text: "Third-party review says it is great",
            topic: "review",
            type: "other",
            confidence: 0.7,
            speaker: "third-party",
            temporal_context: "current",
          },
        ],
      }),
    );

    const { extractClaims } = await import("../claim-extractor.js");
    const claims = await extractClaims(makeSurface());

    expect(claims).toHaveLength(1);
    expect(claims[0]!.text).toBe("$49/month");
    expect(claims[0]!.speaker).toBe("company");
  });

  it("filters out past claims (temporalContext === past)", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockResolvedValueOnce(
      JSON.stringify({
        claims: [
          {
            text: "$49/month",
            topic: "pro-plan-price",
            type: "price",
            confidence: 0.95,
            speaker: "company",
            temporal_context: "current",
          },
          {
            text: "Previously was $29/month",
            topic: "old-price",
            type: "price",
            confidence: 0.85,
            speaker: "company",
            temporal_context: "past",
          },
        ],
      }),
    );

    const { extractClaims } = await import("../claim-extractor.js");
    const claims = await extractClaims(makeSurface());

    expect(claims).toHaveLength(1);
    expect(claims[0]!.text).toBe("$49/month");
  });

  it("returns empty array when LLM returns empty claims", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockResolvedValueOnce(JSON.stringify({ claims: [] }));

    const { extractClaims } = await import("../claim-extractor.js");
    const claims = await extractClaims(makeSurface());

    expect(claims).toHaveLength(0);
  });

  it("applies normalizeTopic to extracted claim topics", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockResolvedValueOnce(
      JSON.stringify({
        claims: [
          {
            text: "10 seats included",
            topic: "professional-seat-limit",
            type: "limit",
            confidence: 0.9,
            speaker: "company",
            temporal_context: "current",
          },
        ],
      }),
    );

    const { extractClaims } = await import("../claim-extractor.js");
    const claims = await extractClaims(makeSurface());

    expect(claims).toHaveLength(1);
    // "professional" normalizes to "pro", "seat" normalizes to "users"
    expect(claims[0]!.topic).toBe("pro-users-limit");
  });

  it("handles stateTexts by including them in the prompt", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockResolvedValueOnce(
      JSON.stringify({
        claims: [
          {
            text: "Annual price: $490/year",
            topic: "pro-annual-price",
            type: "price",
            confidence: 0.9,
            speaker: "company",
            temporal_context: "current",
            billing_period: "annual",
          },
        ],
      }),
    );

    const { extractClaims } = await import("../claim-extractor.js");
    const surface = makeSurface({
      stateTexts: [
        {
          stateLabel: "toggle: Annual",
          text: "Annual pricing: Pro plan $490/year",
        },
      ],
    });
    const claims = await extractClaims(surface);

    expect(claims).toHaveLength(1);
    expect(claims[0]!.qualifiers?.billingPeriod).toBe("annual");

    // Verify the prompt included the stateTexts content
    const callArgs = mockLlm.mock.calls[0]![0];
    expect(callArgs).toContain("[Page state: toggle: Annual]");
    expect(callArgs).toContain("Annual pricing: Pro plan $490/year");
  });

  it("sets default speaker and temporalContext when not provided", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockResolvedValueOnce(
      JSON.stringify({
        claims: [
          {
            text: "Unlimited storage",
            topic: "storage-limit",
            type: "feature",
            confidence: 0.8,
          },
        ],
      }),
    );

    const { extractClaims } = await import("../claim-extractor.js");
    const claims = await extractClaims(makeSurface());

    expect(claims).toHaveLength(1);
    expect(claims[0]!.speaker).toBe("company");
    expect(claims[0]!.temporalContext).toBe("current");
  });
});
