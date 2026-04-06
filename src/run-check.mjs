import { normalizeConfig } from "./config.mjs";
import {
  buildEdges,
  findViolations,
  computeMetrics,
  inferAllowedDependencies,
} from "./analyze.mjs";
import { formatTextReport } from "./report.mjs";

/**
 * @param {string} cwd
 * @param {import('./config.mjs').CheckerConfig} cfg
 */
export async function runCheck(cwd, cfg) {
  const { edges, sourceRoot, dynamicWarnings } = await buildEdges(cwd, cfg);

  const key = (e) => `${e.fromComp}>${e.toComp}`;
  const seen = new Set();
  const uniq = edges.filter((e) => {
    const k = key(e);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  const violations = findViolations(uniq, cfg);
  const metrics = computeMetrics(uniq, cfg);

  const report = formatTextReport({
    components: metrics.components,
    fanIn: metrics.fanIn,
    fanOut: metrics.fanOut,
    instability: metrics.instability,
    distance: metrics.distance,
    violations,
    cycles: metrics.cycles,
    dynamicWarnings,
  });

  let exitCode = 0;
  if (cfg["fail-on-violations"] && violations.length) exitCode = 1;
  if (cfg["fail-on-cycles"] && metrics.cycles.length) exitCode = 1;

  return { report, exitCode, violations, cycles: metrics.cycles, sourceRoot };
}

/**
 * @param {string} cwd
 * @param {string} sourcePathRel
 */
export async function inferConfigFromProject(cwd, sourcePathRel) {
  const base = normalizeConfig({
    "source-path": sourcePathRel,
    "allowed-dependencies": {},
  });
  const { edges } = await buildEdges(cwd, base);
  const allowed = inferAllowedDependencies(edges);
  return normalizeConfig({
    ...base,
    "allowed-dependencies": allowed,
    "fail-on-violations": true,
    "fail-on-cycles": true,
  });
}
