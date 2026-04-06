import { readdir } from "node:fs/promises";
import { join, relative, sep } from "node:path";

/**
 * @param {string} root absolute
 * @param {string} base absolute (source root)
 * @returns {Promise<string[]>} absolute file paths
 */
export async function listJsFilesRecursive(root, base = root) {
  /** @type {string[]} */
  const out = [];
  let entries;
  try {
    entries = await readdir(root, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const ent of entries) {
    const p = join(root, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === "node_modules") continue;
      out.push(...(await listJsFilesRecursive(p, base)));
    } else if (/\.(mjs|cjs|js|jsx|ts|tsx)$/.test(ent.name)) {
      out.push(p);
    }
  }
  return out;
}

/**
 * First path segment under source root → component id (e.g. src/ui/x.js → ui).
 * A lone file at the source root (e.g. src/index.js) → basename without extension, or "root".
 * @param {string} sourceRootAbs
 * @param {string} fileAbs
 */
export function componentForFile(sourceRootAbs, fileAbs) {
  const rel = relative(sourceRootAbs, fileAbs).split(sep).join("/");
  const parts = rel.split("/").filter(Boolean);
  if (parts.length === 0) return "root";
  if (parts.length === 1) {
    const base = parts[0].replace(/\.(mjs|cjs|js|jsx|ts|tsx)$/i, "");
    return base || "root";
  }
  return parts[0];
}
