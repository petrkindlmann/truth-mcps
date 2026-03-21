import type { AuditReport } from "./types.js";

function escapeMarkdown(text: string): string {
  return text.replace(/([|*_~`\\#\[\]<>])/g, "\\$1");
}

export function toJSON(report: AuditReport): string {
  return JSON.stringify(report, null, 2);
}

export function toMarkdown(report: AuditReport): string {
  const lines: string[] = [];

  lines.push("# Audit Report");
  lines.push("");
  lines.push(`**Generated:** ${report.createdAt}`);
  lines.push("");

  // Summary
  lines.push("## Summary");
  lines.push("");
  lines.push(`| Metric | Count |`);
  lines.push(`|--------|-------|`);
  lines.push(`| Surfaces scanned | ${report.summary.surfacesScanned} |`);
  lines.push(`| Claims extracted | ${report.summary.claimsExtracted} |`);
  lines.push(`| Conflicts found | ${report.summary.conflictsFound} |`);
  lines.push(`| Contradictions | ${report.summary.contradictions} |`);
  lines.push(`| Coverage gaps | ${report.summary.coverageGaps} |`);
  lines.push(`| Critical | ${report.summary.critical} |`);
  lines.push(`| Warning | ${report.summary.warning} |`);
  lines.push(`| Info | ${report.summary.info} |`);
  lines.push("");

  // Surfaces
  lines.push("## Surfaces");
  lines.push("");
  for (const surface of report.surfaces) {
    lines.push(`- **${escapeMarkdown(surface.title)}** (${surface.type}): ${surface.url}`);
  }
  lines.push("");

  // Contradictions first, then coverage gaps
  const contradictions = report.conflicts.filter(
    (c) => c.kind === "contradiction",
  );
  const coverageGaps = report.conflicts.filter(
    (c) => c.kind === "coverage-gap",
  );

  if (contradictions.length > 0) {
    lines.push("## Contradictions");
    lines.push("");

    const sorted = [...contradictions].sort((a, b) => {
      const order = { critical: 0, warning: 1, info: 2 };
      return order[a.severity] - order[b.severity];
    });

    for (const conflict of sorted) {
      const icon =
        conflict.severity === "critical"
          ? "[CRITICAL]"
          : conflict.severity === "warning"
            ? "[WARNING]"
            : "[INFO]";

      lines.push(`### ${icon} ${escapeMarkdown(conflict.topic)}`);
      lines.push("");
      lines.push(escapeMarkdown(conflict.explanation));
      lines.push("");

      for (const claim of conflict.claims) {
        lines.push(`- **${claim.surfaceUrl}**: "${escapeMarkdown(claim.text)}"`);
      }
      lines.push("");

      lines.push(`**Recommendation:** ${escapeMarkdown(conflict.recommendation)}`);
      lines.push("");
    }
  }

  if (coverageGaps.length > 0) {
    lines.push("## Coverage Gaps");
    lines.push("");
    lines.push(
      "*These are topics mentioned on some surfaces but absent on others. Not necessarily wrong — not every surface needs to cover every topic.*",
    );
    lines.push("");

    for (const conflict of coverageGaps) {
      lines.push(`- **${escapeMarkdown(conflict.topic)}**: ${escapeMarkdown(conflict.explanation)}`);
    }
    lines.push("");
  }

  if (contradictions.length === 0 && coverageGaps.length === 0) {
    lines.push("## No conflicts found");
    lines.push("");
    lines.push("All surfaces appear consistent with each other.");
    lines.push("");
  }

  return lines.join("\n");
}
