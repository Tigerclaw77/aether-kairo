import test from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import { mkdtemp, rm } from "node:fs/promises";
import { normalizeConfig } from "../src/contracts.mjs";

test("audit is the default and is limited to one effective pass", async () => {
  const targetPath = await mkdtemp(path.join(os.tmpdir(), "visual-director-contract-"));
  try {
    const config = await normalizeConfig({ targetPath, maxPasses: 7 });
    assert.equal(config.mode, "audit");
    assert.equal(config.maxPasses, 7);
    assert.equal(config.effectiveMaxPasses, 1);
    assert.deepEqual(config.viewports.map(({ width, height }) => [width, height]), [[1440, 900], [390, 844]]);
  } finally {
    await rm(targetPath, { recursive: true, force: true });
  }
});

test("maximum passes reject zero and unbounded values", async () => {
  const targetPath = await mkdtemp(path.join(os.tmpdir(), "visual-director-contract-"));
  try {
    await assert.rejects(() => normalizeConfig({ targetPath, maxPasses: 0 }), /between 1 and 10/);
    await assert.rejects(() => normalizeConfig({ targetPath, maxPasses: 11 }), /between 1 and 10/);
  } finally {
    await rm(targetPath, { recursive: true, force: true });
  }
});
