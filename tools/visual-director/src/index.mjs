import path from "node:path";
import { normalizeConfig } from "./contracts.mjs";
import { RepositoryInspector } from "./repository-inspector.mjs";
import { LocalServerManager } from "./server-manager.mjs";
import { PlaywrightBrowserAdapter } from "./browser-adapter.mjs";
import { loadEvaluator, normalizeEvaluation } from "./evaluator.mjs";
import { StructuredChangeApplier } from "./change-applier.mjs";
import { FileArtifactStore, readDesignContract } from "./artifact-store.mjs";
import { inferStartConfig } from "./start-command.mjs";

export async function runVisualDirector(input, options = {}) {
  const config = await normalizeConfig(input, { basePath: options.basePath });
  const inspector = options.adapters?.inspector ?? new RepositoryInspector();
  const repository = await inspector.inspect(config.targetPath);
  const artifactStore = options.adapters?.artifactStore ?? new FileArtifactStore(config);
  const artifactContext = await artifactStore.initialize();
  const designContract = await readDesignContract(config.designContract);
  const evaluator = options.adapters?.evaluator ?? await loadEvaluator(config.evaluator);
  const changeApplier = options.adapters?.changeApplier ?? new StructuredChangeApplier();
  const serverManager = options.adapters?.serverManager ?? new LocalServerManager();
  const browser = options.adapters?.browser ?? new PlaywrightBrowserAdapter(config.browser);
  const passes = [];
  const changedFiles = new Set();
  let finalEvaluation = null;
  let stopReason = null;
  let error = null;
  let baseUrl = config.baseUrl;
  let serverStarted = false;
  let browserOpened = false;
  let activePhase = "startup";

  await artifactStore.writeContext({
    runId: config.runId,
    createdAt: new Date().toISOString(),
    targetPath: config.targetPath,
    route: config.route,
    mode: config.mode,
    maximumPasses: config.effectiveMaxPasses,
    qualityThreshold: config.qualityThreshold,
    viewports: config.viewports,
    references: artifactContext.references,
    designContract: config.designContract,
    direction: config.direction,
    evaluator: { kind: config.evaluator.kind, module: config.evaluator.module },
    repository
  });

  try {
    if (!baseUrl) {
      const startConfig = config.start ?? inferStartConfig(repository, config.targetPath);
      if (!startConfig) throw new Error("No baseUrl or runnable dev/start package script was supplied.");
      activePhase = "render";
      serverStarted = true;
      const started = await serverManager.start(startConfig);
      baseUrl = started.baseUrl;
    }

    activePhase = "render";
    await browser.open();
    browserOpened = true;
    const targetUrl = new URL(config.route, `${baseUrl}/`).toString();

    for (let passNumber = 1; passNumber <= config.effectiveMaxPasses; passNumber += 1) {
      const passDirectory = await artifactStore.createPassDirectory(passNumber);
      const beforeCaptures = await captureViewports(browser, targetUrl, config.viewports, passDirectory, "before");
      activePhase = "evaluation";
      const beforeEvaluation = normalizeEvaluation(await evaluator.evaluate(evaluationContext({
        config,
        repository,
        references: artifactContext.references,
        designContract,
        captures: beforeCaptures,
        passNumber,
        phase: "before"
      })));
      finalEvaluation = beforeEvaluation;

      const pass = {
        passNumber,
        beforeCaptures,
        beforeEvaluation,
        changes: { applied: [], rejected: [], changedFiles: [] },
        afterCaptures: [],
        afterEvaluation: null,
        decision: "",
        continued: false
      };

      if (beforeEvaluation.qualityScore >= config.qualityThreshold) {
        stopReason = "target_quality_reached";
        pass.decision = stopReason;
        await artifactStore.writePass(pass);
        passes.push(pass);
        break;
      }

      if (config.mode === "audit" || config.mode === "propose") {
        stopReason = "human_review_required";
        pass.decision = config.mode === "audit" ? "audit_complete" : "proposal_complete";
        await artifactStore.writePass(pass);
        passes.push(pass);
        break;
      }

      activePhase = "apply";
      pass.changes = await changeApplier.apply({
        targetPath: config.targetPath,
        edits: beforeEvaluation.proposedEdits,
        policy: config.apply
      });

      if (pass.changes.rejected.length && !pass.changes.applied.length) {
        stopReason = "unsafe_or_out_of_scope_change_required";
        pass.decision = stopReason;
        await artifactStore.writePass(pass);
        passes.push(pass);
        break;
      }
      if (!pass.changes.applied.length) {
        stopReason = "no_material_improvement_available";
        pass.decision = stopReason;
        await artifactStore.writePass(pass);
        passes.push(pass);
        break;
      }

      pass.changes.changedFiles.forEach((file) => changedFiles.add(file));
      activePhase = "render";
      pass.afterCaptures = await captureViewports(browser, targetUrl, config.viewports, passDirectory, "after");
      activePhase = "evaluation";
      pass.afterEvaluation = normalizeEvaluation(await evaluator.evaluate(evaluationContext({
        config,
        repository: await inspector.inspect(config.targetPath),
        references: artifactContext.references,
        designContract,
        captures: pass.afterCaptures,
        passNumber,
        phase: "after"
      })));
      finalEvaluation = pass.afterEvaluation;

      if (pass.afterEvaluation.qualityScore >= config.qualityThreshold) {
        stopReason = "target_quality_reached";
        pass.decision = stopReason;
      } else if (pass.afterEvaluation.qualityScore <= beforeEvaluation.qualityScore) {
        stopReason = "no_material_improvement_available";
        pass.decision = "no_measured_improvement";
      } else if (passNumber >= config.effectiveMaxPasses) {
        stopReason = "maximum_passes_reached";
        pass.decision = stopReason;
      } else {
        pass.continued = true;
        pass.decision = "continue_for_material_improvement";
      }

      await artifactStore.writePass(pass);
      passes.push(pass);
      if (stopReason) break;
    }
  } catch (caught) {
    error = caught instanceof Error ? caught.message : String(caught);
    stopReason = activePhase === "evaluation" ? "evaluation_failed" : activePhase === "apply"
      ? "unsafe_or_out_of_scope_change_required"
      : "application_failed_to_render";
  } finally {
    if (browserOpened) await browser.close().catch(() => undefined);
    if (serverStarted) await serverManager.stop().catch(() => undefined);
  }

  stopReason ??= "maximum_passes_reached";
  const report = {
    schemaVersion: 1,
    runId: config.runId,
    completedAt: new Date().toISOString(),
    targetPath: config.targetPath,
    route: config.route,
    mode: config.mode,
    maximumPasses: config.effectiveMaxPasses,
    configuredMaximumPasses: config.maxPasses,
    qualityThreshold: config.qualityThreshold,
    stopReason,
    error,
    repository,
    references: artifactContext.references,
    designContract: config.designContract,
    direction: config.direction,
    passes,
    changedFiles: [...changedFiles],
    finalEvaluation,
    serverLogs: serverManager.logText ?? "",
    ok: !["application_failed_to_render", "evaluation_failed", "unsafe_or_out_of_scope_change_required"].includes(stopReason)
  };
  report.artifacts = await artifactStore.writeFinalReport(report);
  return report;
}

async function captureViewports(browser, targetUrl, viewports, passDirectory, stage) {
  const captures = [];
  for (const viewport of viewports) {
    const screenshotPath = path.join(passDirectory, `${stage}-${viewport.name}.png`);
    captures.push(await browser.capture({ url: targetUrl, viewport, screenshotPath }));
  }
  return captures;
}

function evaluationContext({ config, repository, references, designContract, captures, passNumber, phase }) {
  return {
    targetPath: config.targetPath,
    route: config.route,
    mode: config.mode,
    passNumber,
    phase,
    qualityThreshold: config.qualityThreshold,
    viewports: config.viewports,
    references,
    designContract,
    direction: config.direction,
    repository,
    captures
  };
}

export { DeterministicVisualEvaluator } from "./evaluator.mjs";
export { StructuredChangeApplier } from "./change-applier.mjs";
export { RepositoryInspector } from "./repository-inspector.mjs";
export { FileArtifactStore } from "./artifact-store.mjs";
