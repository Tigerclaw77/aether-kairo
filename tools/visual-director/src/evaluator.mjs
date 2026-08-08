import { pathToFileURL } from "node:url";
import { SEVERITY_ORDER } from "./contracts.mjs";

export async function loadEvaluator(config) {
  if (config.kind === "deterministic") return new DeterministicVisualEvaluator(config.options);
  if (!config.module) throw new Error("A module evaluator requires evaluator.module.");

  const imported = await import(pathToFileURL(config.module).href);
  const evaluator = typeof imported.createEvaluator === "function"
    ? await imported.createEvaluator(config.options)
    : imported.default ?? imported;
  if (!evaluator || typeof evaluator.evaluate !== "function") {
    throw new Error("Evaluator module must export createEvaluator(), a default evaluator, or evaluate().");
  }
  return evaluator;
}

export class DeterministicVisualEvaluator {
  constructor(options = {}) {
    this.options = options;
    this.name = "deterministic-browser-observations";
  }

  async evaluate(context) {
    const findings = [];
    for (const capture of context.captures) {
      const label = capture.viewport.name;
      if (capture.httpStatus && capture.httpStatus >= 400) {
        findings.push(finding("critical", "rendering", `${label} returned HTTP ${capture.httpStatus}`, "The requested page did not render successfully.", "Fix the route or local application error before visual refinement."));
      }
      if (capture.consoleErrors.length) {
        findings.push(finding("high", "rendering", `${label} emitted browser errors`, capture.consoleErrors.slice(0, 3).join(" | "), "Resolve visible runtime failures before visual polish."));
      }
      if (capture.diagnostics.horizontalOverflow) {
        findings.push(finding("high", "responsive", `${label} has horizontal overflow`, `Document width ${capture.diagnostics.documentWidth}px exceeds viewport width ${capture.diagnostics.viewportWidth}px.`, "Constrain the overflowing layout or media at this viewport."));
      }
      if (capture.diagnostics.bodyTextLength < 20) {
        findings.push(finding("high", "composition", `${label} appears visually empty`, "The rendered body contains very little visible text.", "Verify that meaningful application content has completed rendering."));
      }
      if (capture.diagnostics.unlabeledInteractiveCount > 0) {
        findings.push(finding("moderate", "accessibility", `${label} has unlabeled controls`, `${capture.diagnostics.unlabeledInteractiveCount} visible interactive elements have no detectable name.`, "Add visible text or an accessible label while preserving the visual hierarchy."));
      }
      if (capture.diagnostics.missingAltImageCount > 0) {
        findings.push(finding("moderate", "imagery", `${label} has images without alt attributes`, `${capture.diagnostics.missingAltImageCount} visible images omit alt attributes.`, "Add appropriate descriptive or empty alt text based on image purpose."));
      }
      if (capture.diagnostics.smallTextCount > 4) {
        findings.push(finding("moderate", "typography", `${label} relies heavily on sub-12px text`, `${capture.diagnostics.smallTextCount} visible leaf elements use text below 12px.`, "Raise the smallest type or reduce its information burden."));
      }
    }

    const hasVisualBrief = context.references.length > 0 || Boolean(context.designContract || context.direction);
    if (hasVisualBrief) {
      findings.push(finding(
        "moderate",
        "fidelity",
        "Multimodal fidelity assessment is not configured",
        "The deterministic evaluator recorded the references and design direction but cannot make design-judgment claims from pixels alone.",
        "Inject a multimodal evaluator to distinguish intentional design-system differences, implementation limitations, and fidelity failures.",
        "provider-required"
      ));
    }

    const qualityScore = Math.max(0, 100 - findings.reduce((total, item) => total + severityPenalty(item.severity), 0));
    return normalizeEvaluation({
      evaluator: this.name,
      qualityScore,
      confidence: hasVisualBrief ? 0.45 : 0.68,
      summary: findings.length
        ? "Browser-observable issues remain; findings are ranked by expected impact."
        : "No material browser-observable visual issues were detected.",
      findings,
      proposedEdits: []
    });
  }
}

export function normalizeEvaluation(value) {
  if (!value || typeof value !== "object") throw new Error("Evaluator returned no structured result.");
  const qualityScore = Number(value.qualityScore);
  const confidence = Number(value.confidence);
  if (!Number.isFinite(qualityScore) || qualityScore < 0 || qualityScore > 100) {
    throw new Error("Evaluator qualityScore must be between 0 and 100.");
  }
  if (!Number.isFinite(confidence) || confidence < 0 || confidence > 1) {
    throw new Error("Evaluator confidence must be between 0 and 1.");
  }

  const findings = (Array.isArray(value.findings) ? value.findings : []).map((item, index) => ({
    id: String(item.id ?? `finding-${index + 1}`),
    severity: SEVERITY_ORDER[item.severity] == null ? "moderate" : item.severity,
    category: String(item.category ?? "visual"),
    title: String(item.title ?? "Visual discrepancy"),
    evidence: String(item.evidence ?? "No evidence supplied."),
    recommendation: String(item.recommendation ?? "Human review required."),
    referenceDisposition: item.referenceDisposition ? String(item.referenceDisposition) : null
  })).sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);

  return {
    evaluator: String(value.evaluator ?? "custom"),
    qualityScore,
    confidence,
    summary: String(value.summary ?? "Evaluation completed."),
    findings,
    proposedEdits: Array.isArray(value.proposedEdits) ? value.proposedEdits : []
  };
}

function finding(severity, category, title, evidence, recommendation, referenceDisposition = null) {
  return { severity, category, title, evidence, recommendation, referenceDisposition };
}

function severityPenalty(severity) {
  return { critical: 35, high: 18, moderate: 8, low: 3 }[severity] ?? 8;
}
