import { readFile } from "node:fs/promises";

/**
 * @typedef {object} CheckerConfig
 * @property {string} [source-path]
 * @property {Record<string, string[]>} [allowed-dependencies]
 * @property {unknown[]} [forbidden-dependencies]
 * @property {{ "from-ns": string, "to-ns": string }[]} [allowed-exceptions]
 * @property {string[]} [ignored-components]
 * @property {boolean} [fail-on-violations]
 * @property {boolean} [fail-on-cycles]
 * @property {string[]} [abstract-patterns]
 */

/**
 * @param {string} path
 * @returns {Promise<CheckerConfig>}
 */
export async function loadConfig(path) {
  const raw = await readFile(path, "utf8");
  const j = JSON.parse(raw);
  return normalizeConfig(j);
}

/**
 * @param {unknown} j
 * @returns {CheckerConfig}
 */
export function normalizeConfig(j) {
  if (!j || typeof j !== "object") throw new Error("Config must be a JSON object");
  const o = /** @type {Record<string, unknown>} */ (j);
  return {
    "source-path": typeof o["source-path"] === "string" ? o["source-path"] : "src",
    "allowed-dependencies": /** @type {Record<string, string[]>} */ (
      o["allowed-dependencies"] && typeof o["allowed-dependencies"] === "object"
        ? o["allowed-dependencies"]
        : {}
    ),
    "forbidden-dependencies": Array.isArray(o["forbidden-dependencies"])
      ? o["forbidden-dependencies"]
      : [],
    "allowed-exceptions": Array.isArray(o["allowed-exceptions"])
      ? o["allowed-exceptions"]
      : [],
    "ignored-components": Array.isArray(o["ignored-components"])
      ? o["ignored-components"]
      : [],
    "fail-on-violations": o["fail-on-violations"] !== false,
    "fail-on-cycles": o["fail-on-cycles"] !== false,
    "abstract-patterns": Array.isArray(o["abstract-patterns"])
      ? o["abstract-patterns"].map(String)
      : [],
  };
}

/**
 * @param {CheckerConfig} c
 */
export function configToJson(c) {
  return `${JSON.stringify(c, null, 2)}\n`;
}

/**
 * @param {CheckerConfig} base
 */
export function emptyStarterConfig(base = {}) {
  return normalizeConfig({
    "source-path": base["source-path"] ?? "src",
    "allowed-dependencies": base["allowed-dependencies"] ?? {},
    "forbidden-dependencies": [],
    "allowed-exceptions": [],
    "ignored-components": [],
    "fail-on-violations": true,
    "fail-on-cycles": true,
    "abstract-patterns": [],
  });
}
