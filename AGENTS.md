# Aether Kairo Repository Guidance

## Product Intent

Aether Kairo is a strategic opportunity operating system: a private founder/operator command environment for discovering, prioritizing, cultivating, and archiving evidence-backed commercial openings. Treat the dashboard as an interaction surface over real Signal intake, local workflow movement, and executive synthesis.

This is not a chatbot wrapper, passive analytics dashboard, generic AI dashboard, cybersecurity SOC clone, project management tool, stock trading clone, or fake sci-fi UI. The product should feel inevitable: calm, premium, operational, and clearly useful to a strategic operator.

## Current Scope

- Use the real lightweight Signal ingestion layer where implemented. Keep non-Signal workflow state local until a later backend phase.
- Do not add backend, auth, database, billing, or real AI integrations yet.
- Prioritize architecture, visual identity, orchestration metaphor, and interaction feel.
- Keep implementation focused and legible. Do not overengineer.

## Core Units

Semantic names remain primary. Operational labels explain why each specialist exists:

- Signal: Scout - Opportunity Discovery
- Watch: Lookout - Monitoring & Alerts
- Forge: Strategist - Planning & Creation
- Relay: Coordinator - Workflow Orchestration
- Vault: Archivist - Memory & Records
- Adviser: Executive Guidance & Synthesis

Unit personality should be distinct but not cartoonish: Signal is exploratory, Watch is vigilant, Forge is constructive, Relay is connective, Vault is stable, and Adviser is calm and executive-level.

## Experience Direction

- Center the experience on opportunity discovery, prioritization, and operational movement. The primary flow is Signal Feed -> Basket -> Drawing Board -> Vault/Archive.
- Users should be able to select categories, press FETCH, sort, filter, compare, route opportunities between workflow states, and expand opportunities for deeper staff analysis.
- FETCH should feel like a live intelligence sweep: staged staff activity, progressive result reveal, ranking stabilization, and real Signal provenance. Avoid instant static result dumps.
- Opportunities should feel evidence-backed. Expanded analysis should expose contributing signals, observed market conditions, supporting evidence, environmental catalysts, and rationale provenance.
- The first real Signal pipeline lives in `data/signal-pipeline.ts` and `app/api/signal-trends/route.ts`: Google Trends RSS, Google Suggest related searches, adjacent topic extraction, and strategic synthesis. Keep this seam narrow and replaceable.
- Signal Feed is newly surfaced environmental movement. Basket is an active portfolio. Drawing Board is active investigation and refinement. Vault/Archive stores deferred, saturated, dead, harvested, and historically useful opportunities.
- Workflow lifecycle states: Observing, Investigating, Building, Deferred, Saturated, Dead, Harvested.
- Expanded analysis should expose a restrained reasoning chain: observed signals, inferred pressure, market gap hypothesis, strategic hypothesis, and recommended opportunity movement.
- Use "Scan first. Inspect second." Collapsed tiles should be short radar contacts for comparison; expanded mode carries the deeper intelligence.
- Collapsed opportunity tiles should emphasize title, one-line pitch, category, Opportunity Score, Time to $10k, Time to $100k, Time to $1M, capital requirement, launch difficulty, and a small state badge.
- Expanded analysis may show momentum, confidence, catalyst, strategic context, saturation detail, trend convergence, risks, and staff reasoning.
- Use score language only. Never imply guaranteed financial return.
- Opportunity Score represents leverage-adjusted attractiveness: asymmetric upside, scalability, transformational potential, strategic window, and execution plausibility.
- Score bands: 95-100 gold exceptional/asymmetric, 85-94 green strong, 75-84 restrained yellow watchlist/plausible, below 75 muted slate.
- Demonstrate intelligence collection, staff synthesis, prioritization, risk context, momentum, confidence, and operational next steps.
- Reinforce continuity: the system remembers, monitors, adapts, and reassesses without feeling like notification spam.
- Make the user feel they are operating a coordinated intelligence staff.
- Preserve strategic clarity over decorative complexity.

## Design Language

- Dark graphite and slate foundation
- Restrained blue, silver, and gold accents
- Elegant typography and cinematic spacing
- Subtle motion and activity cues
- Premium operational calm

Avoid cyberpunk overload, hacker aesthetics, gaming clutter, excessive neon, busy UI clutter, loud gradients, and generic SaaS patterns.

## Engineering Preferences

- Use the Next.js App Router.
- Keep workflow UI state local until a later persistence phase.
- Prefer small, composable dashboard components.
- Keep shared primitives in `components/ui` and domain components in `components/dashboard`.
- Keep static orchestration constants and fallback display copy in dedicated data modules.
- Preserve clean paths and architecture that can later accept real orchestration services.
