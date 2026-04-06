import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatTextReport } from "../src/report.mjs";

describe("formatTextReport", () => {
  it("includes sections", () => {
    const t = formatTextReport({
      components: ["a"],
      fanIn: { a: 0 },
      fanOut: { a: 0 },
      instability: { a: 0 },
      distance: { a: 1 },
      violations: [{ fromComp: "x", toComp: "y", reason: "not-allowed" }],
      cycles: [["u", "v"]],
      dynamicWarnings: 2,
    });
    assert.match(t, /Violations/);
    assert.match(t, /Cycles/);
    assert.match(t, /dynamic import/);
  });
});
