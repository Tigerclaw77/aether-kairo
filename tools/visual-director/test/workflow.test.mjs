import test from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import { mkdtemp, rm } from "node:fs/promises";
import { runVisualDirector } from "../src/index.mjs";

test("audit mode never reaches the change applier", async () => {
  const fixture = await createFixture();
  let applyCalls = 0;
  try {
    const report = await runVisualDirector({
      targetPath: fixture.targetPath,
      baseUrl: "http://127.0.0.1:9999",
      mode: "audit",
      maxPasses: 5,
      artifactsRoot: fixture.artifactsRoot
    }, { adapters: createAdapters(() => { applyCalls += 1; }) });
    assert.equal(report.passes.length, 1);
    assert.equal(report.stopReason, "human_review_required");
    assert.equal(applyCalls, 0);
    assert.deepEqual(report.changedFiles, []);
  } finally {
    await rm(fixture.root, { recursive: true, force: true });
  }
});

test("propose mode records structured proposals without changing files", async () => {
  const fixture = await createFixture();
  let applyCalls = 0;
  try {
    const report = await runVisualDirector({
      targetPath: fixture.targetPath,
      baseUrl: "http://127.0.0.1:9999",
      mode: "propose",
      maxPasses: 4,
      artifactsRoot: fixture.artifactsRoot
    }, { adapters: createAdapters(() => { applyCalls += 1; }) });
    assert.equal(report.passes.length, 1);
    assert.equal(report.passes[0].beforeEvaluation.proposedEdits.length, 1);
    assert.equal(report.passes[0].decision, "proposal_complete");
    assert.equal(applyCalls, 0);
    assert.deepEqual(report.changedFiles, []);
  } finally {
    await rm(fixture.root, { recursive: true, force: true });
  }
});

test("apply mode cannot exceed its configured maximum passes and writes a report", async () => {
  const fixture = await createFixture();
  let applyCalls = 0;
  try {
    const report = await runVisualDirector({
      targetPath: fixture.targetPath,
      baseUrl: "http://127.0.0.1:9999",
      mode: "apply",
      maxPasses: 2,
      qualityThreshold: 95,
      artifactsRoot: fixture.artifactsRoot
    }, { adapters: createAdapters(() => { applyCalls += 1; }) });
    assert.equal(report.passes.length, 2);
    assert.equal(report.stopReason, "maximum_passes_reached");
    assert.equal(applyCalls, 2);
    assert.ok(report.artifacts.jsonPath.endsWith("report.json"));
    assert.ok(report.artifacts.markdownPath.endsWith("report.md"));
  } finally {
    await rm(fixture.root, { recursive: true, force: true });
  }
});

function createAdapters(onApply) {
  return {
    inspector: {
      async inspect(targetPath) {
        return { targetPath, packageManager: "npm", framework: "fixture", scripts: {}, designSystemEvidence: [] };
      }
    },
    browser: {
      async open() {},
      async close() {},
      async capture({ url, viewport, screenshotPath }) {
        return {
          url,
          viewport,
          screenshotPath,
          title: "Fixture",
          httpStatus: 200,
          consoleErrors: [],
          failedRequests: [],
          diagnostics: { horizontalOverflow: true }
        };
      }
    },
    evaluator: {
      async evaluate(context) {
        const qualityScore = context.passNumber * 20 + (context.phase === "after" ? 10 : 0);
        return {
          qualityScore,
          confidence: 0.9,
          summary: "Synthetic bounded workflow evaluation.",
          findings: [{ severity: "high", category: "responsive", title: "Synthetic issue", evidence: "Fixture evidence", recommendation: "Apply fixture change" }],
          proposedEdits: [{ kind: "replace_text", file: "styles.css", expected: "a", replacement: "b" }]
        };
      }
    },
    changeApplier: {
      async apply() {
        onApply();
        return { applied: [{ file: "styles.css", rationale: "Synthetic change" }], rejected: [], changedFiles: ["styles.css"] };
      }
    }
  };
}

async function createFixture() {
  const root = await mkdtemp(path.join(os.tmpdir(), "visual-director-workflow-"));
  return { root, targetPath: root, artifactsRoot: path.join(root, "artifacts") };
}
