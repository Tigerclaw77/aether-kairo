import path from "node:path";
import { access } from "node:fs/promises";

export const VISUAL_DIRECTOR_MODES = Object.freeze(["audit", "propose", "apply"]);
export const STOP_REASONS = Object.freeze([
  "target_quality_reached",
  "maximum_passes_reached",
  "no_material_improvement_available",
  "application_failed_to_render",
  "evaluation_failed",
  "unsafe_or_out_of_scope_change_required",
  "human_review_required"
]);
export const SEVERITY_ORDER = Object.freeze({ critical: 0, high: 1, moderate: 2, low: 3 });

const DEFAULT_VIEWPORTS = Object.freeze([
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 }
]);

export async function normalizeConfig(input, options = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Visual Director config must be an object.");
  }

  const basePath = path.resolve(options.basePath ?? process.cwd());
  const targetPath = path.resolve(basePath, input.targetPath ?? ".");
  await assertDirectory(targetPath, "targetPath");

  const mode = input.mode ?? "audit";
  if (!VISUAL_DIRECTOR_MODES.includes(mode)) {
    throw new Error(`mode must be one of: ${VISUAL_DIRECTOR_MODES.join(", ")}`);
  }

  const maxPasses = input.maxPasses ?? 3;
  if (!Number.isInteger(maxPasses) || maxPasses < 1 || maxPasses > 10) {
    throw new Error("maxPasses must be an integer between 1 and 10.");
  }

  const qualityThreshold = input.qualityThreshold ?? 85;
  if (!Number.isFinite(qualityThreshold) || qualityThreshold < 0 || qualityThreshold > 100) {
    throw new Error("qualityThreshold must be between 0 and 100.");
  }

  const route = input.route ?? "/";
  if (typeof route !== "string" || !route.startsWith("/")) {
    throw new Error("route must be a path beginning with '/'.");
  }

  const viewports = normalizeViewports(input.viewports ?? DEFAULT_VIEWPORTS);
  const referenceImages = await normalizeExistingFiles(
    input.referenceImages ?? [],
    basePath,
    "referenceImages"
  );
  const designContract = input.designContract
    ? await normalizeExistingFile(input.designContract, basePath, "designContract")
    : null;

  const artifactsRoot = path.resolve(basePath, input.artifactsRoot ?? ".visual-director");
  const runId = sanitizeRunId(input.runId ?? createRunId());
  const baseUrl = input.baseUrl ? normalizeBaseUrl(input.baseUrl) : null;

  return Object.freeze({
    targetPath,
    route,
    mode,
    maxPasses,
    effectiveMaxPasses: mode === "apply" ? maxPasses : 1,
    qualityThreshold,
    viewports,
    referenceImages,
    designContract,
    direction: typeof input.direction === "string" ? input.direction.trim() : "",
    artifactsRoot,
    runId,
    baseUrl,
    start: normalizeStart(input.start, targetPath),
    browser: normalizeBrowser(input.browser),
    evaluator: normalizeEvaluator(input.evaluator, basePath),
    apply: normalizeApply(input.apply)
  });
}

function normalizeViewports(viewports) {
  if (!Array.isArray(viewports) || viewports.length === 0) {
    throw new Error("At least one viewport is required.");
  }

  const names = new Set();
  return viewports.map((viewport, index) => {
    const name = String(viewport?.name ?? `viewport-${index + 1}`).trim();
    const width = Number(viewport?.width);
    const height = Number(viewport?.height);
    if (!name || names.has(name)) throw new Error("Viewport names must be non-empty and unique.");
    if (!Number.isInteger(width) || width < 240 || width > 3840) {
      throw new Error(`Viewport '${name}' width must be an integer from 240 to 3840.`);
    }
    if (!Number.isInteger(height) || height < 320 || height > 2160) {
      throw new Error(`Viewport '${name}' height must be an integer from 320 to 2160.`);
    }
    names.add(name);
    return Object.freeze({ name: sanitizeName(name), width, height });
  });
}

function normalizeStart(start, targetPath) {
  if (start == null) return null;
  if (typeof start !== "object" || Array.isArray(start)) {
    throw new Error("start must be an object with command and args fields.");
  }
  if (typeof start.command !== "string" || !start.command.trim()) {
    throw new Error("start.command must be a non-empty executable name or path.");
  }
  if (start.args != null && !Array.isArray(start.args)) {
    throw new Error("start.args must be an array of strings.");
  }
  const port = Number(start.port ?? 4173);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("start.port must be an integer from 1 to 65535.");
  }
  const cwd = path.resolve(targetPath, start.cwd ?? ".");
  const relativeCwd = path.relative(targetPath, cwd);
  if (relativeCwd.startsWith("..") || path.isAbsolute(relativeCwd)) {
    throw new Error("start.cwd must remain inside targetPath.");
  }
  return Object.freeze({
    command: start.command,
    args: (start.args ?? []).map(String),
    cwd,
    port,
    readyPath: String(start.readyPath ?? "/"),
    timeoutMs: clampInteger(start.timeoutMs ?? 60_000, 1_000, 300_000, "start.timeoutMs"),
    env: normalizeStringRecord(start.env ?? {}, "start.env")
  });
}

function normalizeBrowser(browser = {}) {
  if (typeof browser !== "object" || Array.isArray(browser)) throw new Error("browser must be an object.");
  return Object.freeze({
    headless: browser.headless !== false,
    channel: browser.channel ? String(browser.channel) : null,
    executablePath: browser.executablePath ? path.resolve(String(browser.executablePath)) : null,
    settleMs: clampInteger(browser.settleMs ?? 300, 0, 10_000, "browser.settleMs"),
    navigationTimeoutMs: clampInteger(
      browser.navigationTimeoutMs ?? 30_000,
      1_000,
      120_000,
      "browser.navigationTimeoutMs"
    )
  });
}

function normalizeEvaluator(evaluator, basePath) {
  if (evaluator == null || evaluator === "deterministic") {
    return Object.freeze({ kind: "deterministic", module: null, options: {} });
  }
  if (typeof evaluator === "string") {
    return Object.freeze({ kind: "module", module: path.resolve(basePath, evaluator), options: {} });
  }
  if (typeof evaluator !== "object" || Array.isArray(evaluator)) {
    throw new Error("evaluator must be 'deterministic', a module path, or an object.");
  }
  const kind = evaluator.module ? "module" : evaluator.kind ?? "deterministic";
  if (!['deterministic', 'module'].includes(kind)) throw new Error("Unsupported evaluator kind.");
  return Object.freeze({
    kind,
    module: evaluator.module ? path.resolve(basePath, evaluator.module) : null,
    options: evaluator.options && typeof evaluator.options === "object" ? evaluator.options : {}
  });
}

function normalizeApply(apply = {}) {
  if (typeof apply !== "object" || Array.isArray(apply)) throw new Error("apply must be an object.");
  return Object.freeze({
    allowedPaths: Array.isArray(apply.allowedPaths) ? apply.allowedPaths.map(String) : [],
    maxFilesPerPass: clampInteger(apply.maxFilesPerPass ?? 6, 1, 20, "apply.maxFilesPerPass")
  });
}

function normalizeBaseUrl(value) {
  const url = new URL(String(value));
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error("baseUrl must use http or https.");
  return url.toString().replace(/\/$/, "");
}

async function normalizeExistingFiles(values, basePath, label) {
  if (!Array.isArray(values)) throw new Error(`${label} must be an array.`);
  return Promise.all(values.map((value) => normalizeExistingFile(value, basePath, label)));
}

async function normalizeExistingFile(value, basePath, label) {
  const filePath = path.resolve(basePath, String(value));
  try {
    await access(filePath);
  } catch {
    throw new Error(`${label} file does not exist: ${filePath}`);
  }
  return filePath;
}

async function assertDirectory(directoryPath, label) {
  const { stat } = await import("node:fs/promises");
  try {
    if (!(await stat(directoryPath)).isDirectory()) throw new Error();
  } catch {
    throw new Error(`${label} is not a readable directory: ${directoryPath}`);
  }
}

function normalizeStringRecord(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`${label} must be an object.`);
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, String(entry)]));
}

function clampInteger(value, min, max, label) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) {
    throw new Error(`${label} must be an integer from ${min} to ${max}.`);
  }
  return number;
}

function createRunId() {
  return `${new Date().toISOString().replace(/[:.]/g, "-")}-${Math.random().toString(36).slice(2, 8)}`;
}

function sanitizeRunId(value) {
  const runId = String(value).replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 100);
  if (!runId) throw new Error("runId must contain at least one safe character.");
  return runId;
}

function sanitizeName(value) {
  return value.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-|-$/g, "");
}
