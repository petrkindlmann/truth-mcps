/**
 * Deterministic pre-normalization for claim values.
 *
 * Applied BEFORE any LLM comparison to eliminate trivial false positives:
 * - "$49/mo" = "$49/month"
 * - "10 seats" = "10 users" = "10 team members"
 * - "10K" = "10,000" = "10000"
 * - "Pro Plan" = "pro plan" = "Pro"
 */

// ── Price normalization ─────────────────────────────────────────────

// Sorted longest-first to prevent partial matches ("/mo" matching inside "/month")
const BILLING_PERIOD_RULES: [RegExp, string][] = [
  [/\/monthly\b/g, "/month"],
  [/\/month\b/g, "/month"],
  [/\/mon\b/g, "/month"],
  [/\/mo\b/g, "/month"],
  [/\bper month\b/g, "/month"],
  [/\bper mo\b/g, "/month"],
  [/\bbilled monthly\b/g, "/month"],
  [/\/annually\b/g, "/year"],
  [/\/annual\b/g, "/year"],
  [/\/yearly\b/g, "/year"],
  [/\/year\b/g, "/year"],
  [/\/yr\b/g, "/year"],
  [/\bper year\b/g, "/year"],
  [/\bper annum\b/g, "/year"],
  [/\bbilled annually\b/g, "/year"],
  [/\bbilled yearly\b/g, "/year"],
];

export function normalizePrice(price: string): string {
  let p = price.toLowerCase().trim();

  // Remove whitespace around slashes and currency
  p = p.replace(/\s*\/\s*/g, "/");

  // Remove trailing .00
  p = p.replace(/\.00\b/g, "");

  // Remove commas in numbers
  p = p.replace(/(\d),(\d)/g, "$1$2");

  // Normalize billing period (longest match first via regex with \b)
  for (const [pattern, replacement] of BILLING_PERIOD_RULES) {
    if (pattern.test(p)) {
      p = p.replace(pattern, replacement);
      break;
    }
  }

  // Strip extra whitespace
  p = p.replace(/\s+/g, " ").trim();

  return p;
}

// ── Numeric normalization ───────────────────────────────────────────

export function normalizeNumeric(value: string): string {
  let v = value.toLowerCase().trim();

  // Remove commas
  v = v.replace(/,/g, "");

  // Handle K/M/B suffixes
  const suffixMatch = v.match(/^(\d+(?:\.\d+)?)\s*([kmb])$/i);
  if (suffixMatch) {
    const num = parseFloat(suffixMatch[1]!);
    const suffix = suffixMatch[2]!.toLowerCase();
    const multiplier = suffix === "k" ? 1000 : suffix === "m" ? 1_000_000 : 1_000_000_000;
    v = String(num * multiplier);
  }

  // Remove trailing .0
  v = v.replace(/\.0$/, "");

  return v;
}

// ── Unit/concept synonym normalization ──────────────────────────────

const UNIT_SYNONYMS: Record<string, string> = {
  // People
  seats: "users",
  "team members": "users",
  "team member": "users",
  members: "users",
  collaborators: "users",
  collaborator: "users",
  user: "users",
  seat: "users",
  member: "users",

  // Storage
  space: "storage",
  "disk space": "storage",
  "file storage": "storage",

  // API
  "api calls": "api-requests",
  "api requests": "api-requests",
  "api call": "api-requests",
  "api request": "api-requests",
  requests: "api-requests",
  "request quota": "api-requests",

  // Projects
  workspaces: "projects",
  workspace: "projects",
  project: "projects",
  environments: "projects",
  environment: "projects",

  // Auth
  sso: "single-sign-on",
  "single sign-on": "single-sign-on",
  "single sign on": "single-sign-on",

  // Logs
  "audit log": "audit-logs",
  "audit logs": "audit-logs",
  "activity log": "audit-logs",
  "activity logs": "audit-logs",
  "activity history": "audit-logs",

  // Support
  "priority support": "priority-support",
  "premium support": "priority-support",
  "dedicated support": "priority-support",

  // Retention
  "unlimited history": "full-retention",
  "full history": "full-retention",
  "unlimited retention": "full-retention",
};

export function normalizeUnit(unit: string): string {
  const lower = unit.toLowerCase().trim();
  return UNIT_SYNONYMS[lower] ?? lower;
}

// ── Plan name normalization ─────────────────────────────────────────

const PLAN_NAME_ALIASES: Record<string, string> = {
  free: "free",
  starter: "starter",
  basic: "basic",
  pro: "pro",
  professional: "pro",
  "pro plan": "pro",
  plus: "plus",
  growth: "growth",
  business: "business",
  team: "team",
  teams: "team",
  enterprise: "enterprise",
  "enterprise plan": "enterprise",
  unlimited: "unlimited",
  premium: "premium",
  scale: "scale",
};

export function normalizePlanName(name: string): string {
  const lower = name.toLowerCase().trim();
  // Strip trailing "plan", "tier", "package"
  const stripped = lower
    .replace(/\s+(plan|tier|package|level)$/i, "")
    .trim();
  return PLAN_NAME_ALIASES[stripped] ?? PLAN_NAME_ALIASES[lower] ?? stripped;
}

// ── Full claim text normalization ───────────────────────────────────

/**
 * Normalizes a claim text for deterministic comparison.
 * Returns null if claims are deterministically equivalent.
 */
export function areClaimsDeterministicallyEquivalent(
  textA: string,
  textB: string,
): boolean {
  const a = normalizeClaimText(textA);
  const b = normalizeClaimText(textB);
  return a === b;
}

function normalizeClaimText(text: string): string {
  let t = text.toLowerCase().trim();

  // Normalize numbers
  t = t.replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (match) =>
    match.replace(/,/g, ""),
  );

  // Normalize K/M suffixes
  t = t.replace(/\b(\d+(?:\.\d+)?)\s*k\b/gi, (_, num) =>
    String(parseFloat(num) * 1000),
  );
  t = t.replace(/\b(\d+(?:\.\d+)?)\s*m\b/gi, (_, num) =>
    String(parseFloat(num) * 1_000_000),
  );

  // Normalize billing periods
  for (const [pattern, replacement] of BILLING_PERIOD_RULES) {
    t = t.replace(pattern, replacement);
  }

  // Normalize unit synonyms
  for (const [from, to] of Object.entries(UNIT_SYNONYMS)) {
    t = t.replace(new RegExp(`\\b${escapeRegex(from)}\\b`, "g"), to);
  }

  // Normalize plan names in context
  for (const [from, to] of Object.entries(PLAN_NAME_ALIASES)) {
    if (from !== to) {
      t = t.replace(new RegExp(`\\b${escapeRegex(from)}\\b`, "g"), to);
    }
  }

  // Strip "up to" prefix for limits (keep the number)
  t = t.replace(/\bup to\s+/g, "");

  // Normalize whitespace
  t = t.replace(/\s+/g, " ").trim();

  return t;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ── Topic normalization using synonyms ──────────────────────────────

/**
 * Normalize a kebab-case topic using unit and plan synonyms.
 */
export function normalizeTopic(topic: string): string {
  let t = topic.toLowerCase().trim();

  // Split on hyphens, normalize each segment
  const segments = t.split("-").filter(Boolean);
  const normalized = segments.map((seg) => {
    // Check unit synonyms
    const unitNorm = UNIT_SYNONYMS[seg];
    if (unitNorm) return unitNorm;

    // Check plan name aliases
    const planNorm = PLAN_NAME_ALIASES[seg];
    if (planNorm) return planNorm;

    return seg;
  });

  return normalized.join("-");
}
