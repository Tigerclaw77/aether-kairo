export function createEvaluator() {
  return {
    async evaluate(context) {
      const overflow = context.captures.some((capture) => capture.diagnostics.horizontalOverflow);
      if (!overflow) {
        return {
          evaluator: "smoke-structured-evaluator",
          qualityScore: 94,
          confidence: 0.96,
          summary: "The bounded CSS correction removed horizontal overflow at both viewports.",
          findings: [],
          proposedEdits: []
        };
      }
      return {
        evaluator: "smoke-structured-evaluator",
        qualityScore: 64,
        confidence: 0.98,
        summary: "The hero exceeds the viewport and materially harms desktop and mobile composition.",
        findings: [{
          id: "smoke-horizontal-overflow",
          severity: "high",
          category: "responsive",
          title: "Hero exceeds the viewport",
          evidence: "Browser diagnostics confirm horizontal overflow in at least one required viewport.",
          recommendation: "Constrain the hero to the available width."
        }],
        proposedEdits: [{
          kind: "replace_text",
          file: "styles.css",
          expected: ".hero { width: 120vw; }",
          replacement: ".hero { width: min(100%, 72rem); }",
          rationale: "Remove horizontal overflow while preserving the fixture's composition."
        }]
      };
    }
  };
}
