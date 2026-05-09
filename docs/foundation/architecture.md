# Architecture Foundation

Aether Kairo is structured as a small monorepo with one initial app:

```txt
apps/dashboard
```

The dashboard app separates reusable UI primitives from operational domain components:

```txt
components/ui          shared interface primitives
components/shared      future cross-dashboard shared components
components/dashboard   Aether Kairo command surface components
data                   mock orchestration data
lib                    framework utilities
```

Current data is intentionally local and mocked. Future real orchestration services should replace the `data` module through a narrow adapter rather than being woven directly into visual components.
