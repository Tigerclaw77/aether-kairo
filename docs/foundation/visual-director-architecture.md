# Visual Director Architecture Decision

## Status

Accepted for the initial reusable MVP.

## Context

AK currently contains a Next.js dashboard, local orchestration display data, and a narrow real Signal ingestion seam. It does not yet contain a reusable agent runtime, repository reader, browser automation layer, screenshot pipeline, model-provider abstraction, or artifact store. The foundation architecture explicitly recommends introducing future orchestration through narrow adapters instead of weaving it into dashboard components.

Visual Director must operate against other local frontend repositories without redesigning AK, creating a second general-purpose agent framework, or requiring paid model access for basic validation.

## Decision

Visual Director will live in `tools/visual-director` as a headless npm workspace. It will not be coupled to the dashboard UI or its mock orchestration data.

The workspace exposes:

- a programmatic `runVisualDirector(config, adapters?)` function for future AK or Armory orchestration;
- a config-driven CLI for direct use against another repository;
- a repository inspector that reads a bounded set of project manifests, styles, and component metadata;
- a Playwright browser adapter for local rendering, configurable viewports, diagnostics, and screenshots;
- a visual-evaluator boundary that can be backed by a future multimodal provider;
- a deterministic evaluator for credential-free checks and smoke validation;
- a structured change applier restricted to reviewable frontend text replacements;
- a filesystem artifact store for pass evidence and final JSON/Markdown reports.

The workflow owns the bounded loop and stopping policy. Evaluator proposals are applied only through mode restrictions, path safety, sensitive-file exclusions, and the configured maximum pass count. A locally loaded evaluator module is trusted extension code and must be reviewed like any other executable dependency; the workflow does not claim to sandbox arbitrary adapter code.

## Why this integration point

- It follows the existing monorepo convention while keeping operational tooling out of the product UI.
- It creates a narrow capability boundary without pretending AK already has a real agent runtime.
- It is framework-tolerant: target startup is explicit or inferred from common package scripts, while rendering is browser-based.
- It supports audit and proposal work without changing the target repository.
- It makes apply mode possible without granting an evaluator arbitrary shell or filesystem authority.
- It can later be invoked by Armory without moving ownership of the capability into Armory.

## Initial limitations

- The built-in deterministic evaluator checks browser-observable layout and accessibility signals; reference-image design judgment requires an injected multimodal evaluator.
- The MVP supports local HTTP applications and package-script startup, not authenticated remote environments or arbitrary deployment orchestration.
- Apply mode accepts exact structured frontend text replacements only. It is intentionally not a general coding agent.
- Visual Director records evidence locally and does not add persistence, queues, auth, billing, or production model credentials.
