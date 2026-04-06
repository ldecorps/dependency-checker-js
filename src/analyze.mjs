import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { findComponentCycles } from "./cycles.mjs";
import { listJsFilesRecursive, componentForFile } from "./discover.mjs";
import { extractImports, resolveLocalImport } from "./imports.mjs";

/**
 * @typedef {{ fromFile: string, toFile: string, fromComp: string, toComp: string }} Edge
 * @typedef {import('./config.mjs').CheckerConfig} CheckerConfig
 */

/**
 * @param {string} cwd
 * @param {CheckerConfig} cfg
 */
export async function buildEdges(cwd, cfg) {
  const sourceRoot = resolve(cwd, cfg["source-path"]);
  const files = await listJsFilesRecursive(sourceRoot);
  const ignored = new Set(
    (cfg["ignored-components"] ?? []).map((s) => String(s)),
  );

  /** @type {Edge[]} */
  const edges = [];
  let dynamicWarnings = 0;

  for (const file of files) {
    const fromComp = componentForFile(sourceRoot, file);
    if (ignored.has(fromComp)) continue;

    const src = await readFile(file, "utf8");
    const { staticPaths, dynamicWarnings: dw } = extractImports(src);
    dynamicWarnings += dw;

    for (const spec of staticPaths) {
      const toFile = resolveLocalImport(file, spec);
      if (!toFile.startsWith(sourceRoot)) continue;
      const toComp = componentForFile(sourceRoot, toFile);
      if (ignored.has(toComp)) continue;
      if (fromComp === toComp) continue;
      edges.push({ fromFile: file, toFile, fromComp, toComp });
    }
  }

  return { edges, sourceRoot, dynamicWarnings };
}

/**
 * @param {string} p
 */
export function normalizeNs(p) {
  return p.replace(/\\/g, "/");
}

/**
 * @param {Edge[]} edges
 * @param {CheckerConfig} cfg
 */
export function findViolations(edges, cfg) {
  const allowed = cfg["allowed-dependencies"] ?? {};
  const forbidden = cfg["forbidden-dependencies"] ?? [];
  const exceptions = cfg["allowed-exceptions"] ?? [];

  /** @type {{ fromComp: string, toComp: string, reason: string }[]} */
  const violations = [];

  const isForbidden = (fromC, toC) => {
    for (const f of forbidden) {
      if (Array.isArray(f) && f.length >= 2 && f[0] === fromC && f[1] === toC)
        return true;
      if (f && typeof f === "object" && f.from === fromC && f.to === toC)
        return true;
    }
    return false;
  };

  const isException = (fromF, toF) => {
    const a = normalizeNs(fromF);
    const b = normalizeNs(toF);
    for (const ex of exceptions) {
      if (!ex || typeof ex !== "object") continue;
      if (ex["from-ns"] === a && ex["to-ns"] === b) return true;
    }
    return false;
  };

  for (const e of edges) {
    if (isException(e.fromFile, e.toFile)) continue;
    if (isForbidden(e.fromComp, e.toComp)) {
      violations.push({
        fromComp: e.fromComp,
        toComp: e.toComp,
        reason: "forbidden",
      });
      continue;
    }
    const ok = allowed[e.fromComp];
    if (!ok || !ok.includes(e.toComp)) {
      violations.push({
        fromComp: e.fromComp,
        toComp: e.toComp,
        reason: "not-allowed",
      });
    }
  }

  return violations;
}

/**
 * @param {Edge[]} edges
 * @param {CheckerConfig} cfg
 * @param {string} sourceRoot
 */
export function computeMetrics(edges, cfg) {
  const comps = new Set();
  for (const e of edges) {
    comps.add(e.fromComp);
    comps.add(e.toComp);
  }
  for (const c of Object.keys(cfg["allowed-dependencies"] ?? {})) comps.add(c);

  const fi = new Map();
  const fo = new Map();
  for (const c of comps) {
    fi.set(c, 0);
    fo.set(c, 0);
  }
  const edgeKeys = new Set();
  for (const e of edges) {
    if (e.fromComp === e.toComp) continue;
    edgeKeys.add(`${e.fromComp}>${e.toComp}`);
    fo.set(e.fromComp, (fo.get(e.fromComp) ?? 0) + 1);
    fi.set(e.toComp, (fi.get(e.toComp) ?? 0) + 1);
  }

  const nodeList = [...comps].sort();
  const cycles = findComponentCycles(nodeList, edgeKeys);

  return {
    components: nodeList,
    fanIn: Object.fromEntries(fi),
    fanOut: Object.fromEntries(fo),
    edgeKeys,
    cycles,
    instability: Object.fromEntries(
      [...comps].map((c) => {
        const i = fi.get(c) ?? 0;
        const o = fo.get(c) ?? 0;
        const den = i + o;
        return [c, den === 0 ? 0 : o / den];
      }),
    ),
    distance: Object.fromEntries(
      [...comps].map((c) => {
        const i = fi.get(c) ?? 0;
        const o = fo.get(c) ?? 0;
        const den = i + o;
        const inst = den === 0 ? 0 : o / den;
        const abs = 0;
        return [c, Math.abs(abs + inst - 1)];
      }),
    ),
  };
}

/**
 * Infer allowed map from observed edges (init).
 * @param {Edge[]} edges
 */
export function inferAllowedDependencies(edges) {
  /** @type {Record<string, Set<string>>} */
  const m = {};
  for (const e of edges) {
    if (!m[e.fromComp]) m[e.fromComp] = new Set([e.fromComp]);
    m[e.fromComp].add(e.toComp);
    if (!m[e.toComp]) m[e.toComp] = new Set([e.toComp]);
  }
  /** @type {Record<string, string[]>} */
  const out = {};
  for (const k of Object.keys(m)) out[k] = [...m[k]].sort();
  return out;
}
