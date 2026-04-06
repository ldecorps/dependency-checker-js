import assert from "node:assert/strict";
import { mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { runMain } from "../src/cli.mjs";

function mockProc(cwd) {
  const out = [];
  const err = [];
  return {
    stdout: { write: (s) => out.push(s) },
    stderr: { write: (s) => err.push(s) },
    exitCode: 0,
    cwd: () => cwd,
    _out: () => out.join(""),
    _err: () => err.join(""),
  };
}

describe("runMain edge cases", () => {
  it("parse error sets exit 2", async () => {
    const proc = mockProc(process.cwd());
    await runMain(["--nope"], proc);
    assert.equal(proc.exitCode, 2);
    assert.ok(proc._err().includes("Unknown"));
  });

  it("--init without config path", async () => {
    const proc = mockProc(process.cwd());
    await runMain(["--init"], proc);
    assert.equal(proc.exitCode, 2);
    assert.ok(proc._err().includes("required"));
  });

  it("no config shows help exit 1", async () => {
    const proc = mockProc(process.cwd());
    await runMain([], proc);
    assert.equal(proc.exitCode, 1);
    assert.ok(proc._out().includes("dependency-checker-js"));
  });

  it("invalid JSON config", async () => {
    const root = join(tmpdir(), `cli-bad-${Date.now()}`);
    await mkdir(root, { recursive: true });
    const cfg = join(root, "bad.json");
    await writeFile(cfg, "{ not json", "utf8");
    const proc = mockProc(root);
    await runMain(["bad.json"], proc);
    assert.equal(proc.exitCode, 1);
    assert.ok(proc._err().includes("Config"));
    await rm(root, { recursive: true, force: true });
  });

  it("--init writes config", async () => {
    const root = join(tmpdir(), `cli-init-${Date.now()}`);
    const src = join(root, "src");
    await mkdir(join(src, "a"), { recursive: true });
    await mkdir(join(src, "b"), { recursive: true });
    await writeFile(join(src, "b", "b.js"), "export const b = 1;\n", "utf8");
    await writeFile(
      join(src, "a", "a.js"),
      "import { b } from '../b/b.js';\n",
      "utf8",
    );
    const proc = mockProc(root);
    await runMain(["--init", "dc.json", "--source-path", "src"], proc);
    assert.equal(proc.exitCode, 0);
    const raw = await readFile(join(root, "dc.json"), "utf8");
    assert.ok(raw.includes("allowed-dependencies"));
    await rm(root, { recursive: true, force: true });
  });

  it("check with valid config exits 0", async () => {
    const root = join(tmpdir(), `cli-ok-${Date.now()}`);
    const src = join(root, "src");
    await mkdir(join(src, "ui"), { recursive: true });
    await mkdir(join(src, "core"), { recursive: true });
    await writeFile(join(src, "core", "c.js"), "export const c = 1;\n", "utf8");
    await writeFile(
      join(src, "ui", "v.js"),
      "import { c } from '../core/c.js';\n",
      "utf8",
    );
    const cfg = {
      "source-path": "src",
      "allowed-dependencies": { ui: ["core", "ui"], core: ["core"] },
      "forbidden-dependencies": [],
      "allowed-exceptions": [],
      "ignored-components": [],
      "fail-on-violations": true,
      "fail-on-cycles": true,
    };
    await writeFile(join(root, "dc.json"), JSON.stringify(cfg), "utf8");
    const proc = mockProc(root);
    await runMain(["dc.json"], proc);
    assert.equal(proc.exitCode, 0);
    assert.ok(proc._out().includes("Violations: 0"));
    await rm(root, { recursive: true, force: true });
  });

  it("--source-path overrides config for check", async () => {
    const root = join(tmpdir(), `cli-sp-${Date.now()}`);
    const lib = join(root, "lib");
    await mkdir(join(lib, "x"), { recursive: true });
    await writeFile(join(lib, "x", "x.js"), "export const x = 1;\n", "utf8");
    const cfg = {
      "source-path": "wrong",
      "allowed-dependencies": { x: ["x"] },
      "forbidden-dependencies": [],
      "allowed-exceptions": [],
      "ignored-components": [],
      "fail-on-violations": true,
      "fail-on-cycles": true,
    };
    await writeFile(join(root, "dc.json"), JSON.stringify(cfg), "utf8");
    const proc = mockProc(root);
    await runMain(["dc.json", "--source-path", "lib"], proc);
    assert.equal(proc.exitCode, 0);
    await rm(root, { recursive: true, force: true });
  });
});
