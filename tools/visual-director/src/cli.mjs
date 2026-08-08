#!/usr/bin/env node
import path from "node:path";
import { readFile } from "node:fs/promises";
import { runVisualDirector } from "./index.mjs";

try {
  const { config, basePath } = await loadCliConfig(process.argv.slice(2));
  const report = await runVisualDirector(config, { basePath });
  process.stdout.write(`${JSON.stringify({
    ok: report.ok,
    runId: report.runId,
    stopReason: report.stopReason,
    passes: report.passes.length,
    qualityScore: report.finalEvaluation?.qualityScore ?? null,
    changedFiles: report.changedFiles,
    artifacts: report.artifacts
  }, null, 2)}\n`);
  if (!report.ok) process.exitCode = 1;
} catch (error) {
  process.stderr.write(`Visual Director failed: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}

async function loadCliConfig(args) {
  if (args.includes("--help") || args.includes("-h")) {
    printHelp();
    process.exit(0);
  }

  const values = parseArgs(args);
  let config = {};
  let basePath = process.cwd();
  if (values.config) {
    const configPath = path.resolve(values.config);
    config = JSON.parse(await readFile(configPath, "utf8"));
    basePath = path.dirname(configPath);
  }
  const overrides = {
    targetPath: values.target,
    route: values.route,
    mode: values.mode,
    maxPasses: values.maxPasses ? Number(values.maxPasses) : undefined,
    baseUrl: values.baseUrl,
    designContract: values.designContract,
    direction: values.direction,
    artifactsRoot: values.artifactsRoot,
    evaluator: values.evaluator,
    referenceImages: values.references.length ? values.references : undefined
  };
  config = { ...config, ...Object.fromEntries(Object.entries(overrides).filter(([, value]) => value !== undefined)) };
  if (!config.targetPath) throw new Error("Provide --config or --target.");
  return { config, basePath };
}

function parseArgs(args) {
  const output = { references: [] };
  const names = {
    "--config": "config",
    "--target": "target",
    "--route": "route",
    "--mode": "mode",
    "--max-passes": "maxPasses",
    "--base-url": "baseUrl",
    "--reference": "reference",
    "--design-contract": "designContract",
    "--direction": "direction",
    "--artifacts-root": "artifactsRoot",
    "--evaluator": "evaluator"
  };
  for (let index = 0; index < args.length; index += 1) {
    const name = args[index];
    const key = names[name];
    if (!key) throw new Error(`Unknown argument: ${name}`);
    const value = args[++index];
    if (value == null) throw new Error(`Missing value for ${name}`);
    if (key === "reference") output.references.push(value);
    else output[key] = value;
  }
  return output;
}

function printHelp() {
  process.stdout.write(`AK Visual Director\n\nUsage:\n  npm run visual-director -- --config path/to/config.json\n  npm run visual-director -- --target ../project --route / --mode audit --base-url http://127.0.0.1:3000\n\nModes: audit (default), propose, apply\n`);
}
