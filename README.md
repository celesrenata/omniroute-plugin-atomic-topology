# omniroute-plugin-atomic-topology

Atomic topology **WebGL renderer plugin** for OmniRoute — extracted from the
fork (`celesrenata/OmniRoute` branch `release/v3.8.52`, OR-ATOM cluster) into a
standalone package so it can be mounted on a **vanilla** OmniRoute build
(upstream tag `v3.8.52`) without forking core files.

## What this is

The fork's home-page provider topology gained a 3D "atomic" renderer
(`src/plugins/atomic-topology/`, 87 files) plus the shared topology contract /
fleet-telemetry infrastructure it rides on (`src/shared/topology/`, 30 files).
Neither exists in vanilla OmniRoute — vanilla's home topology is a fixed
ReactFlow 2D component with no renderer registry.

This repo packages the whole closure **preserving the original import paths**
(`@/plugins/atomic-topology/*`, `@/shared/topology/*`), so the host app only
needs vendoring + a small host patch (see `host/patches/README.md`). Zero
edits to any plugin source file.

## Contents

| Path | What |
|------|------|
| `src/plugins/atomic-topology/` | The renderer plugin: manifest, capabilities, layout, event pool, visual encoding, overlays, WebGL2/WebGPU scene (`scene/`, `scene/rt/`, `scene/shaders/`), dev demo harness |
| `src/shared/topology/` | Host contract: `renderer/registry.ts` + `types.ts`, `domain/` (types, lane, fleetInventory, normalizeTopology, recentModels), `telemetry/` (fleet poller, gateway, providers: prometheus/grafana/influxdb2/omniroute, reconcile, traceHistory) |
| `src/app/(dashboard)/home/topologyUtils.ts` | Fork version (superset of vanilla — adds `TopologyEntry`, `TopologyNodeRow`, `withProviderNodeEntries`, `isTopologyEntryInSet`) |
| `src/app/(dashboard)/home/ProviderTopology2D.tsx` | Fork's 2D renderer component (consumed by `BuiltinReactFlowRenderer`) |
| `host/` | Host-app integration files: full replacements + patches + instructions (`host/patches/README.md`) |
| `tests/unit/atomic-topology/`, `tests/unit/telemetry/`, `tests/unit/topology/` | 100 test files (node:test + vitest UI tests) |

## Host integration (vanilla v3.8.52 app)

**Full step-by-step: [`host/patches/README.md`](host/patches/README.md)**

Summary:
1. **Vendor** `src/plugins/atomic-topology/` + `src/shared/topology/` +
   `src/app/(dashboard)/home/topologyUtils.ts` + `ProviderTopology2D.tsx`
   into the host app at the same paths.
2. **Copy host files** from `host/src/` (ProviderTopology.tsx,
   HomeProviderTopologySection.tsx, useRecentCallLogs.ts,
   api/telemetry/fleet/route.ts).
3. **Apply patches** from `host/patches/` (useLiveDashboard lifecycleEvents,
   HomePageClient wiring).
4. **Add deps**: `three@0.186.1`, `@react-three/fiber@9.8.1`.
5. **tsconfig paths**: nothing extra — existing `@/* → ./src/*` resolves all.

## Dependency closure (verified)

Every `@/` import inside the package resolves to:
- (a) package-internal files, or
- (b) host files that exist in vanilla v3.8.52 at the same path
  (`AI_PROVIDERS`, `topologyLabel`, `shared/components/flow/*`,
  `ProviderIcon`, `providerFallbackColor`, `shared/components`), or
- (c) the fork-only host seams shipped in this package.

External deps: `three@0.186.1`, `@react-three/fiber@9.8.1`, `react`,
`react-dom`, `zod`, `pino`, `next-intl`, `next/navigation`.
Server-side seam: `@omniroute/open-sse/utils/generationThroughput` +
dynamic imports of `rateLimitManager`/`requestDedup.ts` — all exist in
vanilla at the same paths.

## Test / typecheck

```bash
# From the host repo root (node_modules + tsconfig paths must resolve):
node --import tsx/esm --test tests/unit/atomic-topology/*.test.ts \
  tests/unit/telemetry/*.test.ts tests/unit/topology/*.test.ts
```

UI tests (`*.test.tsx`, vitest) run inside the host repo's vitest config.

## Provenance

- Extracted 2026-12-18 from `celesrenata/OmniRoute` `release/v3.8.52`
  (OR-ATOM-001…010 pipeline; renderer registry M1, scene M3/M4, quality T10.5e).
- Targets vanilla `v3.8.52` (`ad6f33f66`).
- First validation target: `omniroute-beta` deployment (namespace
  `omniroute-beta`, image `3.8.52-beta-*`), per
  `_tasks/superpowers/plans/2026-12-18-vanilla-parity-plugin-migration.md`.
