import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const bin = join(root, "bin", "dependency-checker-js.mjs");

describe("CLI smoke", () => {
  it("--help", () => {
    const o = execFileSync(process.execPath, [bin, "--help"], { encoding: "utf8" });
    assert.match(o, /dependency-checker-js/);
  });
});
