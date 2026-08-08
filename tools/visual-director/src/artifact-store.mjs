import path from "node:path";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

export class FileArtifactStore {
  constructor(config) {
    this.config = config;
    this.runDirectory = path.join(config.artifactsRoot, config.runId);
  }

  async initialize() {
    await mkdir(this.runDirectory, { recursive: true });
    await mkdir(path.join(this.runDirectory, "references"), { recursive: true });
    const references = [];
    for (const [index, source] of this.config.referenceImages.entries()) {
      const extension = path.extname(source) || ".png";
      const destination = path.join(this.runDirectory, "references", `${String(index + 1).padStart(2, "0")}${extension}`);
      await copyFile(source, destination);
      references.push(destination);
    }
    return { runDirectory: this.runDirectory, references };
  }

  async createPassDirectory(passNumber) {
    const directory = path.join(this.runDirectory, `pass-${String(passNumber).padStart(2, "0")}`);
    await mkdir(directory, { recursive: true });
    return directory;
  }

  async writeContext(context) {
    await writeJson(path.join(this.runDirectory, "context.json"), context);
  }

  async writePass(passRecord) {
    const directory = await this.createPassDirectory(passRecord.passNumber);
    await writeJson(path.join(directory, "pass.json"), passRecord);
    await writeFile(path.join(directory, "critique.md"), renderPassMarkdown(passRecord), "utf8");
  }

  async writeFinalReport(report) {
    const jsonPath = path.join(this.runDirectory, "report.json");
    const markdownPath = path.join(this.runDirectory, "report.md");
    await writeJson(jsonPath, report);
    await writeFile(markdownPath, renderReportMarkdown(report), "utf8");
    return { jsonPath, markdownPath, runDirectory: this.runDirectory };
  }
}

async function writeJson(filePath, value) {
  await writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function renderPassMarkdown(pass) {
  const lines = [
    `# Visual Director Pass ${pass.passNumber}`,
    "",
    `- Quality before: ${formatScore(pass.beforeEvaluation)}`,
    `- Quality after: ${formatScore(pass.afterEvaluation)}`,
    `- Continued: ${pass.continued ? "yes" : "no"}`,
    `- Decision: ${pass.decision}`,
    "",
    "## Prioritized findings",
    ""
  ];
  const findings = pass.beforeEvaluation?.findings ?? [];
  if (!findings.length) lines.push("No material findings.", "");
  for (const finding of findings) {
    lines.push(`### ${finding.severity.toUpperCase()}: ${finding.title}`, "", finding.evidence, "", `Recommendation: ${finding.recommendation}`, "");
  }
  lines.push("## Changes", "");
  if (!pass.changes?.applied?.length) lines.push("No files changed.", "");
  for (const change of pass.changes?.applied ?? []) lines.push(`- ${change.file}: ${change.rationale}`);
  for (const rejection of pass.changes?.rejected ?? []) lines.push(`- Rejected ${rejection.file}: ${rejection.reason}`);
  return `${lines.join("\n")}\n`;
}

function renderReportMarkdown(report) {
  const lines = [
    "# Visual Director Final Report",
    "",
    `- Run: ${report.runId}`,
    `- Mode: ${report.mode}`,
    `- Target: ${report.targetPath}`,
    `- Route: ${report.route}`,
    `- Stop reason: ${report.stopReason}`,
    `- Passes completed: ${report.passes.length}/${report.maximumPasses}`,
    `- Final quality: ${formatScore(report.finalEvaluation)}`,
    `- Final confidence: ${report.finalEvaluation ? Math.round(report.finalEvaluation.confidence * 100) + "%" : "unavailable"}`,
    "",
    "## Summary",
    "",
    report.finalEvaluation?.summary ?? report.error ?? "No evaluation was produced.",
    "",
    "## Files changed",
    ""
  ];
  if (!report.changedFiles.length) lines.push("No target files changed.");
  else report.changedFiles.forEach((file) => lines.push(`- ${file}`));
  lines.push("", "## Remaining prioritized discrepancies", "");
  const findings = report.finalEvaluation?.findings ?? [];
  if (!findings.length) lines.push("No material discrepancies were reported.");
  else findings.forEach((finding) => lines.push(`- **${finding.severity.toUpperCase()} — ${finding.title}:** ${finding.recommendation}`));
  lines.push("", "## Evidence", "");
  for (const pass of report.passes) {
    lines.push(`- Pass ${pass.passNumber}: ${pass.beforeCaptures.map((capture) => capture.screenshotPath).join(", ")}`);
    if (pass.afterCaptures?.length) lines.push(`- Pass ${pass.passNumber} after: ${pass.afterCaptures.map((capture) => capture.screenshotPath).join(", ")}`);
  }
  lines.push("", "Visual quality is an assessed judgment, not a claim of objective perfection.", "");
  return `${lines.join("\n")}\n`;
}

function formatScore(evaluation) {
  return evaluation ? `${evaluation.qualityScore}/100` : "not evaluated";
}

export async function readDesignContract(filePath) {
  return filePath ? readFile(filePath, "utf8") : "";
}
