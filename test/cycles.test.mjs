import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findComponentCycles } from "../src/cycles.mjs";

describe("findComponentCycles", () => {
  it("detects two-node cycle", () => {
    const nodes = ["a", "b"];
    const keys = new Set(["a>b", "b>a"]);
    const c = findComponentCycles(nodes, keys);
    assert.ok(c.length >= 1);
  });

  it("no false positive on DAG", () => {
    const nodes = ["a", "b", "c"];
    const keys = new Set(["a>b", "b>c"]);
    const c = findComponentCycles(nodes, keys);
    assert.equal(c.length, 0);
  });
});
