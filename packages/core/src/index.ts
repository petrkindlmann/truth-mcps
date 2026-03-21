export type {
  Surface,
  Claim,
  Conflict,
  ConflictKind,
  AuditReport,
  Screenshot,
  StaleAssessment,
  PlanData,
  PlanConflict,
  ArticleAudit,
  ClaimChange,
} from "./types.js";

export { crawlSurface, crawlMultiple, captureScreenshot, closeBrowser } from "./crawler.js";
export { extractClaims } from "./claim-extractor.js";
export { resolveEntities } from "./entity-resolver.js";
export {
  findConflicts,
  compareTwoClaims,
  compareClaimsDeterministically,
  getSkippedClusterCount,
  resetSkippedClusterCount,
} from "./comparator.js";
export { scoreSeverity } from "./severity-scorer.js";
export { toJSON, toMarkdown } from "./report-generator.js";
export { compareVisual } from "./visual-comparator.js";
export { llm, llmVision } from "./llm.js";
export type { LlmOptions } from "./llm.js";
export {
  cleanJsonResponse,
  generateId,
  validateUrlForFetch,
  detectImageMediaType,
  parseImageContentType,
} from "./utils.js";
export type { ImageMediaType } from "./utils.js";
export {
  normalizePrice,
  normalizeNumeric,
  normalizeUnit,
  normalizePlanName,
  normalizeTopic,
  areClaimsDeterministicallyEquivalent,
} from "./normalizer.js";
export { normalizeTopicsGlobally } from "./topic-normalizer.js";
export { logger } from "./logger.js";
export type { LogLevel } from "./logger.js";
export { getCrawlTimeoutMs, getUserAgent, getLlmConcurrency } from "./config.js";
export { guessSurfaceType } from "./crawler.js";
