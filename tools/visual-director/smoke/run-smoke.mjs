import path from "node:path";
import net from "node:net";
import os from "node:os";
import { cp, mkdtemp, rm, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { runVisualDirector } from "../src/index.mjs";

const smokeDirectory = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(smokeDirectory, "../../..");
const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "ak-visual-director-smoke-"));
const targetPath = path.join(temporaryRoot, "sample-frontend");
const port = await findFreePort();

try {
  await cp(path.join(smokeDirectory, "fixture"), targetPath, { recursive: true });
  const report = await runVisualDirector({
    targetPath,
    route: "/",
    mode: "apply",
    maxPasses: 3,
    qualityThreshold: 90,
    viewports: [
      { name: "desktop", width: 1440, height: 900 },
      { name: "mobile", width: 390, height: 844 }
    ],
    start: {
      command: process.execPath,
      args: ["server.mjs"],
      port,
      timeoutMs: 20_000
    },
    evaluator: { module: path.join(smokeDirectory, "smoke-evaluator.mjs") },
    direction: "Remove the intentional overflow without changing fixture behavior.",
    apply: { allowedPaths: ["styles.css"], maxFilesPerPass: 1 },
    artifactsRoot: path.join(workspaceRoot, ".visual-director", "smoke")
  });

  assert.equal(report.ok, true);
  assert.equal(report.stopReason, "target_quality_reached");
  assert.ok(report.passes.length <= 3, "maximum pass count must be enforced");
  assert.deepEqual(report.changedFiles, ["styles.css"]);
  assert.equal(report.passes[0].beforeCaptures.length, 2);
  assert.equal(report.passes[0].afterCaptures.length, 2);
  await stat(report.artifacts.jsonPath);
  await stat(report.artifacts.markdownPath);
  for (const capture of [...report.passes[0].beforeCaptures, ...report.passes[0].afterCaptures]) {
    await stat(capture.screenshotPath);
  }

  process.stdout.write(`${JSON.stringify({
    ok: true,
    stopReason: report.stopReason,
    passes: report.passes.length,
    qualityBefore: report.passes[0].beforeEvaluation.qualityScore,
    qualityAfter: report.finalEvaluation.qualityScore,
    changedFiles: report.changedFiles,
    artifacts: report.artifacts
  }, null, 2)}\n`);
} finally {
  await rm(temporaryRoot, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
}

async function findFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 0;
      server.close((error) => error ? reject(error) : resolve(port));
    });
  });
}
