import { describe, it, expect } from "vitest";
import {
  normalizePrice,
  normalizeNumeric,
  normalizePlanName,
  normalizeUnit,
  areClaimsDeterministicallyEquivalent,
  normalizeTopic,
} from "../normalizer.js";

describe("normalizePrice", () => {
  it("normalizes /mo to /month", () => {
    expect(normalizePrice("$49/mo")).toBe("$49/month");
  });

  it("strips trailing .00", () => {
    expect(normalizePrice("$49.00/month")).toBe("$49/month");
  });

  it("removes commas in numbers", () => {
    expect(normalizePrice("$1,299/year")).toBe("$1299/year");
  });

  it('normalizes "per month" to /month', () => {
    expect(normalizePrice("$29 per month")).toBe("$29 /month");
  });

  it("normalizes /yr to /year", () => {
    expect(normalizePrice("$499/yr")).toBe("$499/year");
  });

  it("normalizes /annually to /year", () => {
    expect(normalizePrice("$499/annually")).toBe("$499/year");
  });

  it("lowercases everything", () => {
    expect(normalizePrice("$49/Mo")).toBe("$49/month");
  });

  it("removes whitespace around slashes", () => {
    expect(normalizePrice("$49 / mo")).toBe("$49/month");
  });

  it("handles billed monthly", () => {
    expect(normalizePrice("$29 billed monthly")).toBe("$29 /month");
  });

  it("handles billed annually", () => {
    expect(normalizePrice("$290 billed annually")).toBe("$290 /year");
  });

  it("normalizes multiple billing periods in one string", () => {
    expect(normalizePrice("$29 per month billed monthly")).toBe("$29 /month /month");
  });
});

describe("normalizeNumeric", () => {
  it("removes commas", () => {
    expect(normalizeNumeric("10,000")).toBe("10000");
  });

  it("expands K suffix", () => {
    expect(normalizeNumeric("10K")).toBe("10000");
  });

  it("expands M suffix", () => {
    expect(normalizeNumeric("1M")).toBe("1000000");
  });

  it("handles decimal K suffix", () => {
    expect(normalizeNumeric("5.5K")).toBe("5500");
  });

  it("handles B suffix", () => {
    expect(normalizeNumeric("2B")).toBe("2000000000");
  });

  it("strips trailing .0", () => {
    expect(normalizeNumeric("100.0")).toBe("100");
  });

  it("passes through plain numbers", () => {
    expect(normalizeNumeric("42")).toBe("42");
  });

  it("is case-insensitive", () => {
    expect(normalizeNumeric("10k")).toBe("10000");
  });
});

describe("normalizePlanName", () => {
  it('normalizes "Professional Plan" to "pro"', () => {
    expect(normalizePlanName("Professional Plan")).toBe("pro");
  });

  it('normalizes "Enterprise" to "enterprise"', () => {
    expect(normalizePlanName("Enterprise")).toBe("enterprise");
  });

  it('normalizes "Teams" to "team"', () => {
    expect(normalizePlanName("Teams")).toBe("team");
  });

  it('normalizes "Pro Plan" to "pro"', () => {
    expect(normalizePlanName("Pro Plan")).toBe("pro");
  });

  it('normalizes "Enterprise Plan" to "enterprise"', () => {
    expect(normalizePlanName("Enterprise Plan")).toBe("enterprise");
  });

  it("strips trailing tier/package/level", () => {
    expect(normalizePlanName("Business Tier")).toBe("business");
    expect(normalizePlanName("Growth Package")).toBe("growth");
    expect(normalizePlanName("Premium Level")).toBe("premium");
  });

  it("returns lowercased input for unknown plans", () => {
    expect(normalizePlanName("Custom")).toBe("custom");
  });

  it("trims whitespace", () => {
    expect(normalizePlanName("  Pro  ")).toBe("pro");
  });
});

describe("normalizeUnit", () => {
  it('normalizes "team members" to "users"', () => {
    expect(normalizeUnit("team members")).toBe("users");
  });

  it('normalizes "seats" to "users"', () => {
    expect(normalizeUnit("seats")).toBe("users");
  });

  it('normalizes "api calls" to "api-requests"', () => {
    expect(normalizeUnit("api calls")).toBe("api-requests");
  });

  it('normalizes "SSO" to "single-sign-on"', () => {
    expect(normalizeUnit("SSO")).toBe("single-sign-on");
  });

  it('normalizes "collaborators" to "users"', () => {
    expect(normalizeUnit("collaborators")).toBe("users");
  });

  it('normalizes "workspaces" to "projects"', () => {
    expect(normalizeUnit("workspaces")).toBe("projects");
  });

  it('normalizes "audit log" to "audit-logs"', () => {
    expect(normalizeUnit("audit log")).toBe("audit-logs");
  });

  it('normalizes "premium support" to "priority-support"', () => {
    expect(normalizeUnit("premium support")).toBe("priority-support");
  });

  it("returns unknown units as-is (lowercased)", () => {
    expect(normalizeUnit("widgets")).toBe("widgets");
  });
});

describe("areClaimsDeterministicallyEquivalent", () => {
  it("matches identical claims", () => {
    expect(areClaimsDeterministicallyEquivalent("10 seats", "10 seats")).toBe(
      true,
    );
  });

  it("matches after unit synonym normalization", () => {
    expect(
      areClaimsDeterministicallyEquivalent("10 seats", "10 users"),
    ).toBe(true);
  });

  it("matches after numeric normalization (commas)", () => {
    expect(
      areClaimsDeterministicallyEquivalent("10,000 api calls", "10000 api calls"),
    ).toBe(true);
  });

  it("matches after K suffix expansion", () => {
    expect(
      areClaimsDeterministicallyEquivalent(
        "10K api calls",
        "10000 api-requests",
      ),
    ).toBe(true);
  });

  it("matches after billing period normalization", () => {
    expect(
      areClaimsDeterministicallyEquivalent("$49/mo", "$49/month"),
    ).toBe(true);
  });

  it("matches with up to prefix stripped", () => {
    expect(
      areClaimsDeterministicallyEquivalent("up to 10 users", "10 users"),
    ).toBe(true);
  });

  it("returns false for genuinely different claims", () => {
    expect(
      areClaimsDeterministicallyEquivalent("10 users", "50 users"),
    ).toBe(false);
  });

  it("returns false for different units that are not synonyms", () => {
    expect(
      areClaimsDeterministicallyEquivalent("10 users", "10 projects"),
    ).toBe(false);
  });

  it("matches plan name aliases", () => {
    expect(
      areClaimsDeterministicallyEquivalent(
        "Professional plan includes SSO",
        "Pro plan includes single-sign-on",
      ),
    ).toBe(true);
  });
});

describe("normalizeTopic", () => {
  it("lowercases and trims", () => {
    expect(normalizeTopic("  Pro-Plan  ")).toBe("pro-plan");
  });

  it("normalizes known segments via unit synonyms", () => {
    expect(normalizeTopic("seat-limit")).toBe("users-limit");
  });

  it("normalizes known segments via plan aliases", () => {
    expect(normalizeTopic("professional-seats")).toBe("pro-users");
  });

  it("passes through unknown segments", () => {
    expect(normalizeTopic("custom-feature")).toBe("custom-feature");
  });

  it("handles single-segment topics", () => {
    expect(normalizeTopic("enterprise")).toBe("enterprise");
  });
});
