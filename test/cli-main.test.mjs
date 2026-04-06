import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { runMain } from "../src/cli.mjs";

describe("runMain", () => {
  it("prints help", async () => {
    const out = [];
    const proc = {
      stdout: { write: (s) => out.push(s) },
      stderr: { write: () => {} },
      exitCode: 0,
      cwd: () => process.cwd(),
    };
    await runMain(["--help"], proc);
    assert.equal(proc.exitCode, 0);
    assert.ok(out.join("").includes("dependency-checker-js"));
  });
});
