import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseArgs, printHelp } from "../src/parse-args.mjs";

describe("parseArgs", () => {
  it("parses config path and flags", () => {
    const p = parseArgs([
      "dep.json",
      "--init",
      "--source-path",
      "lib",
      "--format",
      "edn",
    ]);
    assert.equal(p.configPath, "dep.json");
    assert.equal(p.init, true);
    assert.equal(p.sourcePath, "lib");
    assert.equal(p.sourcePathFromFlag, true);
    assert.equal(p.format, "edn");
  });

  it("no --source-path → sourcePathFromFlag false", () => {
    const p = parseArgs(["c.json"]);
    assert.equal(p.sourcePathFromFlag, false);
  });

  it("unknown throws", () => {
    assert.throws(() => parseArgs(["--what"]), /Unknown/);
  });

  it("parses --force-init", () => {
    const p = parseArgs(["--force-init", "cfg.json"]);
    assert.equal(p.forceInit, true);
    assert.equal(p.configPath, "cfg.json");
  });
});

describe("printHelp", () => {
  it("mentions dependency-checker", () => {
    assert.match(printHelp(), /dependency-checker-js/);
  });
});
