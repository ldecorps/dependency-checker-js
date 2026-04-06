import assert from "node:assert/strict";
import { mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { normalizeConfig } from "../src/config.mjs";
import { runCheck, inferConfigFromProject } from "../src/run-check.mjs";

describe("runCheck", () => {
  it("passes when policy matches graph", async () => {
    const root = join(tmpdir(), `chk-${Date.now()}`);
    const src = join(root, "src");
    await mkdir(join(src, "ui"), { recursive: true });
    await mkdir(join(src, "core"), { recursive: true });
    await writeFile(join(src, "core", "c.js"), "export const c = 1;\n", "utf8");
    await writeFile(
      join(src, "ui", "v.js"),
      "import { c } from '../core/c.js';\n",
      "utf8",
    );
    const cfg = normalizeConfig({
      "source-path": "src",
      "allowed-dependencies": { ui: ["core", "ui"], core: ["core"] },
    });
    const { exitCode, violations } = await runCheck(root, cfg);
    assert.equal(violations.length, 0);
    assert.equal(exitCode, 0);
    await rm(root, { recursive: true, force: true });
  });
});

describe("inferConfigFromProject", () => {
  it("creates allowed map", async () => {
    const root = join(tmpdir(), `inf-${Date.now()}`);
    const src = join(root, "lib");
    await mkdir(join(src, "a"), { recursive: true });
    await mkdir(join(src, "b"), { recursive: true });
    await writeFile(join(src, "b", "b.js"), "export const b = 1;\n", "utf8");
    await writeFile(
      join(src, "a", "a.js"),
      "import { b } from '../b/b.js';\n",
      "utf8",
    );
    const cfg = await inferConfigFromProject(root, "lib");
    assert.ok(cfg["allowed-dependencies"].a?.includes("b"));
    await rm(root, { recursive: true, force: true });
  });
});
