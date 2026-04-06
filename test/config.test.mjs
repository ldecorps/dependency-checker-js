import assert from "node:assert/strict";
import { mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import {
  configToJson,
  emptyStarterConfig,
  loadConfig,
  normalizeConfig,
} from "../src/config.mjs";

describe("normalizeConfig", () => {
  it("fills defaults", () => {
    const c = normalizeConfig({});
    assert.equal(c["source-path"], "src");
    assert.deepEqual(c["allowed-dependencies"], {});
    assert.equal(c["fail-on-violations"], true);
  });

  it("preserves allowed-dependencies", () => {
    const c = normalizeConfig({
      "allowed-dependencies": { ui: ["core"] },
    });
    assert.deepEqual(c["allowed-dependencies"].ui, ["core"]);
  });

  it("rejects non-object", () => {
    assert.throws(() => normalizeConfig(null), /object/);
  });
});

describe("loadConfig", () => {
  it("reads JSON file", async () => {
    const root = join(tmpdir(), `lc-${Date.now()}`);
    await mkdir(root, { recursive: true });
    const p = join(root, "c.json");
    await writeFile(
      p,
      JSON.stringify({ "source-path": "lib", "allowed-dependencies": {} }),
      "utf8",
    );
    const c = await loadConfig(p);
    assert.equal(c["source-path"], "lib");
    await rm(root, { recursive: true, force: true });
  });
});

describe("emptyStarterConfig", () => {
  it("returns normalized starter", () => {
    const s = emptyStarterConfig({ "source-path": "app" });
    assert.equal(s["source-path"], "app");
    assert.deepEqual(s["forbidden-dependencies"], []);
  });
});

describe("configToJson", () => {
  it("ends with newline", () => {
    assert.ok(configToJson(normalizeConfig({})).endsWith("\n"));
  });
});
