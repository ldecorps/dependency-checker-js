import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { extractImports, resolveLocalImport } from "../src/imports.mjs";
import { join } from "node:path";

describe("extractImports", () => {
  it("collects relative import and require", () => {
    const { staticPaths, dynamicWarnings } = extractImports(`
import x from './a.js';
const r = require("./b.cjs");
`);
    assert.ok(staticPaths.includes("./a.js"));
    assert.ok(staticPaths.includes("./b.cjs"));
    assert.equal(dynamicWarnings, 0);
  });

  it("warns on dynamic import without string literal", () => {
    const { dynamicWarnings } = extractImports("import(x)");
    assert.equal(dynamicWarnings, 1);
  });

  it("ignores non-relative package imports", () => {
    const { staticPaths } = extractImports(`import x from 'some-pkg';\n`);
    assert.deepEqual(staticPaths, []);
  });
});

describe("resolveLocalImport", () => {
  it("resolves relative path", () => {
    const from = join("/tmp", "proj", "src", "ui", "x.js");
    const r = resolveLocalImport(from, "./util.js");
    assert.ok(r.endsWith("ui/util.js"));
  });
});
