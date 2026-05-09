# Aether Kairo Repository Guidance

## Product Intent

Aether Kairo is an objective-driven opportunity operations intelligence environment. Treat it as an executive mission control layer where a user operates an intelligence staff around active pursuits, investigations, initiatives, opportunity hunts, and strategic operations.

This is not a chatbot wrapper, passive analytics dashboard, generic AI dashboard, cybersecurity SOC clone, project management tool, or fake sci-fi UI. The product should feel inevitable: calm, premium, operational, and clearly useful to a strategic operator.

## Current Scope

- Use mock orchestration data only.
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

- Center the experience on Objectives. An Objective is a pursuit, investigation, initiative, operational goal, opportunity hunt, or strategic operation.
- Users should be able to create, prioritize, monitor, and review objectives; inspect unit contributions; and receive synthesized recommendations.
- Objectives should feel alive over time through momentum shifts, confidence changes, escalation states, urgency, opportunity windows, strategic decay or growth, recent developments, and evolving recommendations.
- Show believable opportunity workflows: emerging market signals, competitor movement, regulatory monitoring, opportunity scoring, strategic recommendations, execution coordination, and historical pattern recall.
- Demonstrate intelligence collection, delegation, synthesis, prioritization, risk tracking, escalation, and operational awareness.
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
- Keep UI state local while data is mocked.
- Prefer small, composable dashboard components.
- Keep shared primitives in `components/ui` and domain components in `components/dashboard`.
- Keep mock orchestration data in a dedicated data module.
- Preserve clean paths and architecture that can later accept real orchestration services.
