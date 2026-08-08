# Visual Director

Visual Director is AK's reusable, bounded visual QA workflow for local frontend repositories. It performs the render → inspect → critique → improve → verify loop before returning evidence for human review.

It is not a redesign of AK, a general coding agent, or a claim that deterministic pixel measurements equal design judgment.

## Architecture

Visual Director is a headless npm workspace at `tools/visual-director`. It is deliberately separate from the dashboard's local display data.

The public boundary is:

```js
import { runVisualDirector } from "@aether-kairo/visual-director";

const report = await runVisualDirector(config, { adapters });
```

The CLI calls the same function:

```powershell
npm.cmd run visual-director -- --config C:\path\to\visual-director.config.json
```

The workflow is composed of narrow units:

- repository inspector: detects package manager, scripts, framework, styles, components, and design-system evidence;
- local server manager: starts an explicit command or infers a common `dev`/`start` package script;
- browser adapter: uses Playwright Chromium for navigation, render diagnostics, and screenshots;
- visual evaluator: converts screenshots, browser observations, references, and direction into ranked findings and structured edits;
- structured change applier: permits exact, reviewable frontend text replacements only;
- artifact store: records context, pass evidence, screenshots, and final JSON/Markdown reports.

The architecture decision is recorded in `docs/foundation/visual-director-architecture.md`.

## Inputs

The config accepts:

- `targetPath`: required local repository or frontend directory;
- `route`: route beginning with `/`, default `/`;
- `baseUrl`: connect to an already-running local application;
- `start`: optional `{ command, args, cwd, port, readyPath, timeoutMs, env }` launch definition;
- `referenceImages`: zero or more screenshots or mockups;
- `designContract`: optional Markdown design contract;
- `direction`: optional natural-language design direction;
- `viewports`: named width/height definitions; defaults to 1440×900 desktop and 390×844 mobile;
- `maxPasses`: integer from 1 to 10; default 3;
- `qualityThreshold`: assessed stopping threshold from 0 to 100; default 85;
- `mode`: `audit`, `propose`, or `apply`; default `audit`;
- `evaluator`: `deterministic` or an evaluator module path;
- `apply.allowedPaths`: optional target-relative path allowlist;
- `apply.maxFilesPerPass`: bounded edit count;
- `artifactsRoot`: evidence output root; default `.visual-director`.

Paths in a JSON config are resolved relative to that config file. Programmatic paths are resolved relative to the supplied `basePath` or current working directory.

See `tools/visual-director/examples/visual-director.config.example.json`.

## Reference images and design contracts

Visual Director supports:

1. reference images only;
2. a design contract only;
3. both together.

References are copied into the run evidence directory and passed to the evaluator with every capture. A multimodal evaluator should explicitly classify a difference as an intentional design-system difference, an implementation limitation, or a fidelity failure. It should not copy irrelevant reference content.

The optional design contract is plain Markdown. The example at `tools/visual-director/examples/design-contract.example.md` covers product personality, typography, spacing, layout, components, imagery, color, depth, motion, responsive expectations, and anti-patterns.

## Evaluation boundary

The built-in deterministic evaluator requires no credentials. It checks browser-observable evidence such as render failures, browser errors, horizontal overflow, empty output, unlabeled controls, missing image alt attributes, and excessive sub-12px text. It ranks findings as critical, high, moderate, or low impact.

It intentionally does not claim semantic reference fidelity. If references or written visual direction are present, it records that multimodal judgment is still required and lowers confidence.

A capable evaluator can be injected without changing orchestration:

```js
export function createEvaluator(options) {
  return {
    async evaluate(context) {
      // Send context.captures and context.references to a multimodal provider.
      // Return qualityScore, confidence, summary, ranked findings, and optional structured edits.
    }
  };
}
```

No provider keys are hardcoded or written to evidence. Provider-specific credentials and request code belong inside the injected evaluator module. Evaluator modules are trusted local executable code; review them before use. The default applier constrains the edits they return, but it cannot sandbox arbitrary code inside a loaded module.

## Modes

### Audit

Captures and evaluates once, writes the report, changes no target files, and stops for human review.

### Propose

Captures and evaluates once, records specific evaluator-proposed edits in pass evidence, changes no target files, and stops for human review.

### Apply

Must be explicitly requested. It can apply evaluator-proposed `replace_text` edits, re-render, re-evaluate, and repeat only while measured improvement remains and the maximum pass count has not been reached.

## Apply-mode safety

Apply mode cannot execute arbitrary evaluator code as shell commands or patches. The built-in applier enforces:

- exact text must occur once;
- paths must resolve inside the target repository, including after symlink resolution;
- only CSS, preprocessor, HTML, and component presentation files are accepted;
- API, server, auth, database, migration, payment, billing, analytics, and tracking paths are blocked;
- replacements that appear to introduce network, data, auth, payment, or analytics behavior are blocked;
- optional path allowlists and per-pass edit limits;
- batch validation before writes and rollback if a write fails;
- one structured edit per file in each pass, preventing overlapping replacements;
- no apply access from audit or propose mode;
- no pass beyond the configured maximum.

These controls do not replace code review. Apply results are intentionally narrow and reviewable.

## Stopping behavior

The final report records one explicit stop reason:

- `target_quality_reached`;
- `maximum_passes_reached`;
- `no_material_improvement_available`;
- `application_failed_to_render`;
- `evaluation_failed`;
- `unsafe_or_out_of_scope_change_required`;
- `human_review_required`.

Apply mode also stops when the assessed score does not improve after a change. Visual Director never claims objective perfection.

## Artifacts

Each run produces:

```text
.visual-director/<run-id>/
  context.json
  references/
  pass-01/
    before-desktop.png
    before-mobile.png
    after-desktop.png       # apply mode when a change is accepted
    after-mobile.png
    pass.json
    critique.md
  report.json
  report.md
```

Pass records include screenshots, ranked discrepancies, proposed/applied/rejected edits, changed files, quality/confidence, remaining findings, and the continue/stop decision. `.visual-director/` is ignored by AK Git.

## Browser requirements

Install dependencies from the AK root with `npm.cmd install`. Playwright Chromium must be available. If the browser is absent, install it with:

```powershell
npx.cmd playwright install chromium
```

An existing Chromium executable or channel can also be supplied through `browser.executablePath` or `browser.channel`.

The target must be reachable over local HTTP. Supply `baseUrl` for an already-running application, or an explicit structured `start` command. Common package `dev` and `start` scripts can be inferred, but explicit startup is more reliable for nonstandard projects.

## Validation

Credential-free checks are:

```powershell
npm.cmd run test:visual-director
npm.cmd run visual-director:smoke
```

The smoke harness copies a disposable static frontend to a temporary directory, starts it locally, captures desktop/mobile screenshots, uses a fixture evaluator to propose one CSS-only overflow correction, applies it, captures again, verifies improved quality, writes reports, and removes the temporary target. It never edits a production application.

## Current MVP limitations

- No built-in production multimodal provider is configured yet.
- No automatic authenticated-session setup is provided.
- Application startup inference covers common package scripts, not arbitrary environments.
- Browser-observable diagnostics are intentionally limited; they are not a substitute for visual model judgment.
- Structured edits support exact replacements, not broad refactors or generated patch execution.
- Evidence is local filesystem output; there is no persistence service, queue, or dashboard surface.
- Motion is reduced for stable screenshots and is not yet evaluated as a timeline or recording.

## Future Armory invocation

Armory does not need an integration in this phase. It can later call `runVisualDirector` with a target, route, references, mode, and maximum passes, then consume `report.json` and its screenshot paths. AK retains ownership of the capability and its safety policy.
