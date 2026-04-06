import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { Given, Then, When } from "@cucumber/cucumber";
import { mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const execFileAsync = promisify(execFile);
const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const bin = join(repoRoot, "bin", "dependency-checker-js.mjs");

When("I run dependency-checker-js with {string}", async function (argstr) {
  const args = argstr.split(" ").filter(Boolean);
  try {
    const { stdout, stderr } = await execFileAsync(process.execPath, [bin, ...args], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    this.lastCode = 0;
    this.lastOut = stdout + stderr;
  } catch (e) {
    this.lastCode = e.code ?? 1;
    this.lastOut = (e.stdout || "") + (e.stderr || "");
  }
});

Given("a temp project with allowed policy", async function () {
  this.tmpRoot = join(tmpdir(), `gh-dc-${Date.now()}`);
  const src = join(this.tmpRoot, "src");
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
  const cfgPath = join(this.tmpRoot, "dependency-checker.json");
  await writeFile(cfgPath, JSON.stringify(cfg, null, 2), "utf8");
  this.cfgPath = cfgPath;
});

When("I check the temp project", async function () {
  try {
    const { stdout, stderr } = await execFileAsync(
      process.execPath,
      [bin, this.cfgPath],
      { cwd: this.tmpRoot, encoding: "utf8" },
    );
    this.lastCode = 0;
    this.lastOut = stdout + stderr;
  } catch (e) {
    this.lastCode = e.code ?? 1;
    this.lastOut = (e.stdout || "") + (e.stderr || "");
  }
});

Then("the exit code is {int}", function (n) {
  assert.strictEqual(this.lastCode, n);
});

Then("output contains {string}", function (sub) {
  assert.ok(this.lastOut.includes(sub), this.lastOut);
});
