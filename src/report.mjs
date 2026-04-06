/**
 * @param {object} p
 * @param {string[]} p.components
 * @param {Record<string, number>} p.fanIn
 * @param {Record<string, number>} p.fanOut
 * @param {Record<string, number>} p.instability
 * @param {Record<string, number>} p.distance
 * @param {{ fromComp: string, toComp: string, reason: string }[]} p.violations
 * @param {string[][]} p.cycles
 * @param {number} p.dynamicWarnings
 */
export function formatTextReport(p) {
  const lines = [];
  lines.push("Dependency Analysis");
  lines.push("===================");
  lines.push(`Components: ${p.components.length}`);
  lines.push(`Warnings (dynamic import/require): ${p.dynamicWarnings}`);
  lines.push(`Violations: ${p.violations.length}`);
  lines.push(`Cycles: ${p.cycles.length}`);
  lines.push("");
  lines.push("Component metrics");
  lines.push("-------------------");
  for (const c of p.components) {
    lines.push(
      `${c}: fanIn=${p.fanIn[c] ?? 0} fanOut=${p.fanOut[c] ?? 0} I=${(p.instability[c] ?? 0).toFixed(3)} D=${(p.distance[c] ?? 0).toFixed(3)}`,
    );
  }
  if (p.violations.length) {
    lines.push("");
    lines.push("Violations");
    lines.push("----------");
    for (const v of p.violations) {
      lines.push(`  ${v.fromComp} -> ${v.toComp} (${v.reason})`);
    }
  }
  if (p.cycles.length) {
    lines.push("");
    lines.push("Cycles (components)");
    lines.push("-------------------");
    for (const cy of p.cycles) {
      lines.push(`  ${cy.join(" -> ")}`);
    }
  }
  return `${lines.join("\n")}\n`;
}
