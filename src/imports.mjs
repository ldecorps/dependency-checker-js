import { dirname, join, normalize, resolve } from "node:path";

const IMPORT_RE =
  /(?:^|\n|;|\s)(?:import\s+(?:type\s+)?[\w*{}\s,]*\s+from\s+)?['"](\.[^'"]+)['"]|import\s*\(\s*['"](\.[^'"]+)['"]\s*\)/g;
const REQUIRE_RE = /require\s*\(\s*['"](\.[^'"]+)['"]\s*\)/g;

/**
 * @param {string} source
 * @returns {{ staticPaths: string[], dynamicWarnings: number }}
 */
export function extractImports(source) {
  const staticPaths = new Set();
  let dynamicWarnings = 0;

  let m;
  const importRe = /import\s+[\s\S]*?from\s+['"]([^'"]+)['"]/g;
  while ((m = importRe.exec(source)) !== null) {
    const spec = m[1];
    if (spec.startsWith(".") && !spec.includes("${")) staticPaths.add(spec);
    else if (!spec.startsWith(".") && !spec.startsWith("node:")) {
      /* external package — ignore */
    }
  }

  while ((m = REQUIRE_RE.exec(source)) !== null) {
    staticPaths.add(m[1]);
  }

  if (/\bimport\s*\(\s*[^'"]/.test(source) || /\brequire\s*\(\s*[^'"]/.test(source)) {
    dynamicWarnings += 1;
  }

  return { staticPaths: [...staticPaths], dynamicWarnings };
}

/**
 * Resolve ./ and ../ spec from file directory.
 * @param {string} fromFileAbs
 * @param {string} spec
 */
export function resolveLocalImport(fromFileAbs, spec) {
  const dir = dirname(fromFileAbs);
  return normalize(resolve(dir, spec));
}
