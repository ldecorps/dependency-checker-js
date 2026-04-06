import assert from "node:assert/strict";
import { mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { componentForFile, listJsFilesRecursive } from "../src/discover.mjs";

describe("componentForFile", () => {
  it("uses first path segment under source root", () => {
    const root = "/proj/src";
    assert.equal(componentForFile(root, "/proj/src/ui/view.js"), "ui");
    assert.equal(componentForFile(root, "/proj/src/core/a/b.js"), "core");
    assert.equal(componentForFile(root, "/proj/src/index.js"), "index");
  });
});

describe("listJsFilesRecursive", () => {
  it("returns empty when root is missing", async () => {
    const files = await listJsFilesRecursive(join(tmpdir(), `missing-${Date.now()}`));
    assert.deepEqual(files, []);
  });

  it("finds js files", async () => {
    const d = join(tmpdir(), `dc-${Date.now()}`);
    await mkdir(join(d, "a", "b"), { recursive: true });
    await writeFile(join(d, "a", "x.js"), "//x", "utf8");
    await writeFile(join(d, "a", "b", "y.mjs"), "//y", "utf8");
    const files = await listJsFilesRecursive(d);
    assert.equal(files.length, 2);
    await rm(d, { recursive: true, force: true });
  });
});
