import assert from "node:assert/strict";
import { mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import {
  buildEdges,
  findViolations,
  inferAllowedDependencies,
  normalizeNs,
} from "../src/analyze.mjs";
import { normalizeConfig } from "../src/config.mjs";

describe("normalizeNs", () => {
  it("normalizes slashes", () => {
    assert.match(normalizeNs("a\\b"), /a\/b/);
  });
});

describe("inferAllowedDependencies", () => {
  it("merges edges", () => {
    const m = inferAllowedDependencies([
      { fromComp: "ui", toComp: "core", fromFile: "", toFile: "" },
      { fromComp: "core", toComp: "util", fromFile: "", toFile: "" },
    ]);
    assert.ok(m.ui.includes("core"));
    assert.ok(m.core.includes("util"));
  });
});

describe("findViolations", () => {
  it("flags forbidden dependency (tuple)", () => {
    const v = findViolations(
      [
        {
          fromComp: "a",
          toComp: "b",
          fromFile: "/x",
          toFile: "/y",
        },
      ],
      normalizeConfig({
        "allowed-dependencies": { a: ["b"] },
        "forbidden-dependencies": [["a", "b"]],
      }),
    );
    assert.equal(v.length, 1);
    assert.equal(v[0].reason, "forbidden");
  });

  it("flags forbidden dependency (object)", () => {
    const v = findViolations(
      [
        {
          fromComp: "a",
          toComp: "b",
          fromFile: "/x",
          toFile: "/y",
        },
      ],
      normalizeConfig({
        "allowed-dependencies": { a: ["b"] },
        "forbidden-dependencies": [{ from: "a", to: "b" }],
      }),
    );
    assert.equal(v.length, 1);
    assert.equal(v[0].reason, "forbidden");
  });

  it("flags disallowed edge", () => {
    const v = findViolations(
      [{ fromComp: "ui", toComp: "core", fromFile: "/a", toFile: "/b" }],
      normalizeConfig({
        "allowed-dependencies": { ui: [], core: [] },
      }),
    );
    assert.ok(v.some((x) => x.reason === "not-allowed"));
  });

  it("respects allowed-exceptions", () => {
    const fromFile = join("/app", "src", "ui", "x.js");
    const toFile = join("/app", "src", "core", "y.js");
    const v = findViolations(
      [
        {
          fromComp: "ui",
          toComp: "core",
          fromFile,
          toFile,
        },
      ],
      normalizeConfig({
        "allowed-dependencies": { ui: [] },
        "allowed-exceptions": [
          { "from-ns": normalizeNs(fromFile), "to-ns": normalizeNs(toFile) },
        ],
      }),
    );
    assert.equal(v.length, 0);
  });
});

describe("buildEdges integration", () => {
  it("finds cross-component import", async () => {
    const root = join(tmpdir(), `p-${Date.now()}`);
    const src = join(root, "src");
    await mkdir(join(src, "ui"), { recursive: true });
    await mkdir(join(src, "core"), { recursive: true });
    await writeFile(
      join(src, "core", "c.js"),
      "export const c = 1;\n",
      "utf8",
    );
    await writeFile(
      join(src, "ui", "v.js"),
      "import { c } from '../core/c.js';\nexport const x = c;\n",
      "utf8",
    );
    const cfg = normalizeConfig({ "source-path": "src" });
    const { edges } = await buildEdges(root, cfg);
    assert.ok(edges.some((e) => e.fromComp === "ui" && e.toComp === "core"));
    await rm(root, { recursive: true, force: true });
  });
});
