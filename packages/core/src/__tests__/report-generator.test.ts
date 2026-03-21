import { describe, it, expect } from "vitest";
import { toJSON, toMarkdown } from "../report-generator.js";
import type { AuditReport } from "../types.js";

function makeReport(overrides?: Partial<AuditReport>): AuditReport {
  return {
    id: "report-1",
    createdAt: "2025-01-15T10:00:00Z",
    surfaces: overrides?.surfaces ?? [
      {
        url: "https://example.com/pricing",
        type: "pricing",
        title: "Pricing Page",
        crawledAt: "2025-01-15T09:00:00Z",
        rawText: "Pro plan $49/mo",
        rawHtml: "<div>Pro plan $49/mo</div>",
      },
      {
        url: "https://example.com/docs",
        type: "docs",
        title: "Documentation",
        crawledAt: "2025-01-15T09:05:00Z",
        rawText: "Pro plan $59/mo",
        rawHtml: "<div>Pro plan $59/mo</div>",
      },
    ],
    warnings: overrides?.warnings ?? [],
    claims: overrides?.claims ?? [
      {
        id: "claim-1",
        surfaceUrl: "https://example.com/pricing",
        text: "Pro plan $49/mo",
        topic: "pro-price",
        type: "price",
        confidence: 0.95,
      },
      {
        id: "claim-2",
        surfaceUrl: "https://example.com/docs",
        text: "Pro plan $59/mo",
        topic: "pro-price",
        type: "price",
        confidence: 0.9,
      },
    ],
    conflicts: overrides?.conflicts ?? [
      {
        id: "conflict-1",
        topic: "pro-price",
        claims: [
          {
            id: "claim-1",
            surfaceUrl: "https://example.com/pricing",
            text: "Pro plan $49/mo",
            topic: "pro-price",
            type: "price",
            confidence: 0.95,
          },
          {
            id: "claim-2",
            surfaceUrl: "https://example.com/docs",
            text: "Pro plan $59/mo",
            topic: "pro-price",
            type: "price",
            confidence: 0.9,
          },
        ],
        severity: "critical",
        kind: "contradiction",
        explanation: "Pricing page says $49/mo but docs say $59/mo",
        recommendation: "Update docs to match pricing page",
      },
    ],
    summary: overrides?.summary ?? {
      surfacesScanned: 2,
      claimsExtracted: 2,
      conflictsFound: 1,
      contradictions: 1,
      coverageGaps: 0,
      critical: 1,
      warning: 0,
      info: 0,
    },
  };
}

describe("toJSON", () => {
  it("produces valid JSON", () => {
    const report = makeReport();
    const json = toJSON(report);
    expect(() => JSON.parse(json)).not.toThrow();
  });

  it("round-trips the report data", () => {
    const report = makeReport();
    const json = toJSON(report);
    const parsed = JSON.parse(json);
    expect(parsed.id).toBe("report-1");
    expect(parsed.summary.conflictsFound).toBe(1);
    expect(parsed.conflicts).toHaveLength(1);
    expect(parsed.surfaces).toHaveLength(2);
  });

  it("includes all summary fields", () => {
    const report = makeReport();
    const parsed = JSON.parse(toJSON(report));
    expect(parsed.summary).toEqual({
      surfacesScanned: 2,
      claimsExtracted: 2,
      conflictsFound: 1,
      contradictions: 1,
      coverageGaps: 0,
      critical: 1,
      warning: 0,
      info: 0,
    });
  });
});

describe("toMarkdown", () => {
  it("includes the report title", () => {
    const md = toMarkdown(makeReport());
    expect(md).toContain("# Audit Report");
  });

  it("includes the Summary section with table", () => {
    const md = toMarkdown(makeReport());
    expect(md).toContain("## Summary");
    expect(md).toContain("Surfaces scanned | 2");
    expect(md).toContain("Claims extracted | 2");
    expect(md).toContain("Conflicts found | 1");
  });

  it("includes the Surfaces section", () => {
    const md = toMarkdown(makeReport());
    expect(md).toContain("## Surfaces");
    expect(md).toContain("**Pricing Page** (pricing)");
    expect(md).toContain("**Documentation** (docs)");
  });

  it("includes the Contradictions section with severity icon", () => {
    const md = toMarkdown(makeReport());
    expect(md).toContain("## Contradictions");
    expect(md).toContain("[CRITICAL]");
    expect(md).toContain("pro-price");
    expect(md).toContain("Pricing page says $49/mo but docs say $59/mo");
  });

  it("includes recommendation in contradictions", () => {
    const md = toMarkdown(makeReport());
    expect(md).toContain("**Recommendation:** Update docs to match pricing page");
  });

  it("includes Coverage Gaps section when present", () => {
    const report = makeReport({
      conflicts: [
        {
          id: "gap-1",
          topic: "sso-support",
          claims: [
            {
              id: "claim-3",
              surfaceUrl: "https://example.com/pricing",
              text: "SSO included",
              topic: "sso-support",
              type: "feature",
              confidence: 0.9,
            },
          ],
          severity: "info",
          kind: "coverage-gap",
          explanation: "SSO mentioned on pricing page but not in docs",
          recommendation: "Add SSO info to docs",
        },
      ],
      summary: {
        surfacesScanned: 2,
        claimsExtracted: 2,
        conflictsFound: 1,
        contradictions: 0,
        coverageGaps: 1,
        critical: 0,
        warning: 0,
        info: 1,
      },
    });
    const md = toMarkdown(report);
    expect(md).toContain("## Coverage Gaps");
    expect(md).toContain("**sso-support**");
    expect(md).toContain("SSO mentioned on pricing page but not in docs");
  });

  it('shows "No conflicts found" when there are no conflicts', () => {
    const report = makeReport({
      conflicts: [],
      summary: {
        surfacesScanned: 2,
        claimsExtracted: 2,
        conflictsFound: 0,
        contradictions: 0,
        coverageGaps: 0,
        critical: 0,
        warning: 0,
        info: 0,
      },
    });
    const md = toMarkdown(report);
    expect(md).toContain("## No conflicts found");
    expect(md).toContain("All surfaces appear consistent");
  });

  it("sorts contradictions by severity (critical first)", () => {
    const report = makeReport({
      conflicts: [
        {
          id: "c-warning",
          topic: "feature-a",
          claims: [
            {
              id: "cl-1",
              surfaceUrl: "https://example.com/a",
              text: "Feature A enabled",
              topic: "feature-a",
              type: "feature",
              confidence: 0.9,
            },
            {
              id: "cl-2",
              surfaceUrl: "https://example.com/b",
              text: "Feature A disabled",
              topic: "feature-a",
              type: "feature",
              confidence: 0.9,
            },
          ],
          severity: "warning",
          kind: "contradiction",
          explanation: "Warning conflict",
          recommendation: "Fix it",
        },
        {
          id: "c-critical",
          topic: "price-b",
          claims: [
            {
              id: "cl-3",
              surfaceUrl: "https://example.com/a",
              text: "$10/mo",
              topic: "price-b",
              type: "price",
              confidence: 0.95,
            },
            {
              id: "cl-4",
              surfaceUrl: "https://example.com/b",
              text: "$20/mo",
              topic: "price-b",
              type: "price",
              confidence: 0.95,
            },
          ],
          severity: "critical",
          kind: "contradiction",
          explanation: "Critical conflict",
          recommendation: "Fix price",
        },
      ],
      summary: {
        surfacesScanned: 2,
        claimsExtracted: 4,
        conflictsFound: 2,
        contradictions: 2,
        coverageGaps: 0,
        critical: 1,
        warning: 1,
        info: 0,
      },
    });
    const md = toMarkdown(report);
    const criticalPos = md.indexOf("[CRITICAL]");
    const warningPos = md.indexOf("[WARNING]");
    expect(criticalPos).toBeLessThan(warningPos);
  });

  it("includes the generated date", () => {
    const md = toMarkdown(makeReport());
    expect(md).toContain("2025-01-15T10:00:00Z");
  });
});
