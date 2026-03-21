export interface Surface {
  url: string;
  type:
    | "pricing"
    | "marketing"
    | "helpcenter"
    | "changelog"
    | "docs"
    | "app"
    | "other";
  title: string;
  crawledAt: string; // ISO timestamp
  rawText: string;
  rawHtml: string;
  /** Additional text captured from interactive states (toggles, accordions) */
  stateTexts?: { stateLabel: string; text: string }[];
}

export interface Claim {
  id: string;
  surfaceUrl: string;
  text: string; // exact text from the surface
  topic: string; // normalized topic: "pro-plan-seats", "api-rate-limit", etc.
  type:
    | "feature"
    | "limit"
    | "price"
    | "date"
    | "policy"
    | "commitment"
    | "other";
  confidence: number; // 0-1, how confident the extractor is this is a real claim

  // ── Provenance fields (ChatGPT architecture feedback) ──
  /** The entity this claim is about: "Pro plan", "API", "Free trial" */
  subject?: string;
  /** Who is making this claim: the company, a competitor mention, historical reference */
  speaker?: "company" | "competitor" | "third-party" | "historical" | "hypothetical";
  /** Temporal context: is this about current state, past state, or announced future */
  temporalContext?: "current" | "past" | "announced" | "conditional";
  /** Qualifiers that scope the claim */
  qualifiers?: {
    billingPeriod?: string;
    scope?: string; // "workspace", "account", "organization"
    region?: string;
    condition?: string; // "when billed annually", "with add-on"
  };
  /** Page section where the claim was found */
  sourceSection?: string;
}

export type ConflictKind = "contradiction" | "coverage-gap";

export interface Conflict {
  id: string;
  topic: string;
  claims: Claim[]; // 2+ claims that disagree
  severity: "critical" | "warning" | "info";
  kind: ConflictKind;
  explanation: string; // human-readable explanation of the conflict
  recommendation: string; // what to fix
}

export interface AuditReport {
  id: string;
  createdAt: string;
  surfaces: Surface[];
  claims: Claim[];
  conflicts: Conflict[];
  warnings: string[];
  summary: {
    surfacesScanned: number;
    claimsExtracted: number;
    conflictsFound: number;
    contradictions: number;
    coverageGaps: number;
    critical: number;
    warning: number;
    info: number;
  };
}

export interface Screenshot {
  url: string; // image URL on the marketing page
  pageUrl: string; // page it was found on
  isProductScreenshot: boolean;
  staleness: "current" | "likely-stale" | "definitely-stale";
  confidence: number;
  explanation: string;
  /** Base64-encoded PNG of the current product state for side-by-side comparison */
  currentProductBase64?: string;
}

export interface StaleAssessment {
  screenshots: Screenshot[];
  summary: {
    total: number;
    current: number;
    likelyStale: number;
    definitelyStale: number;
  };
}

export interface PlanData {
  planName: string;
  source: string; // "stripe" | "pricing-page" | "help-docs" | etc.
  sourceUrl: string;
  price?: string;
  currency?: string;
  billingPeriod?: string;
  limits: Record<string, string>; // { "seats": "10", "api_calls": "10000" }
  features: string[];
}

export interface PlanConflict {
  planName: string;
  field: string; // "price" | "seats" | "name" | specific limit
  values: { source: string; sourceUrl: string; value: string }[];
  severity: "critical" | "warning" | "info";
  explanation: string;
  recommendation?: string;
}

export interface ArticleAudit {
  url: string;
  title: string;
  lastUpdated?: string;
  issues: {
    type:
      | "wrong-plan-name"
      | "wrong-price"
      | "wrong-feature"
      | "stale-screenshot"
      | "removed-feature"
      | "wrong-steps"
      | "other";
    detail: string;
    severity: "critical" | "warning" | "info";
    currentTruth: string;
    articleSays: string;
  }[];
  overallSeverity: "critical" | "warning" | "info" | "ok";
  estimatedTraffic: "high" | "medium" | "low" | "unknown";
}

export interface ClaimChange {
  topic: string;
  type:
    | "added"
    | "removed"
    | "strengthened"
    | "weakened"
    | "made-vaguer"
    | "made-more-specific"
    | "changed";
  before?: Claim;
  after?: Claim;
  explanation: string;
}
