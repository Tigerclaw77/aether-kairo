# Aether Kairo

Aether Kairo is a premium operational intelligence dashboard prototype for a coordinated framework of specialized AI units.

This repository currently focuses on the product metaphor, visual system, and mock orchestration experience. It does not include backend services, authentication, persistent storage, payment flows, or real AI execution.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-inspired component structure
- Framer Motion

## Structure

```txt
apps/
  dashboard/          Next.js operational command dashboard
docs/
  foundation/         Product, design, and architecture foundations
```

## Prototype Scope

- Coordinated unit model: Forge, Watch, Signal, Relay, Vault, Crown
- Mock operational coordination feed
- Simulated multi-agent task execution
- Task routing visualization
- System state, alerts, memory references, and metadata

## Getting Started

```bash
npm install
npm run dev
```

The dashboard app runs from `apps/dashboard`.

## Visual Director

AK also includes a headless, reusable visual QA workflow at `tools/visual-director`. It can inspect another local frontend repository, capture desktop/mobile evidence, evaluate visual discrepancies, optionally perform bounded frontend-only refinements, and write pass-by-pass reports.

See [`docs/visual-director.md`](docs/visual-director.md) for architecture, invocation, safety, and current limitations.
