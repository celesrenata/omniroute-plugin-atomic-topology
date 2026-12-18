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
needs tsconfig `paths` aliases + two small host files (see below). Zero edits
to any plugin source file.

## Contents

| Path | What |
|------|------|
| `src/plugins/atomic-topology/` | The renderer plugin: manifest, capabilities, layout, event pool, visual encoding, overlays, WebGL2/WebGPU scene (`scene/`, `scene/rt/`, `scene/shaders/`), dev demo harness |
| `src/shared/topology/` | Host contract the plugin consumes: `renderer/registry.ts` + `types.ts`, `domain/` (types, lane, fleetInventory, normalizeTopology, recentModels), `telemetry/` (fleet poller, providers: prometheus/grafana/influxdb2/omniroute, reconcile, traceHistory) |
| `src/app/(dashboard)/home/topologyUtils.ts` | Fork version (superset of vanilla's — adds `TopologyEntry`, `TopologyNodeRow`, `withProviderNodeEntries`, `isTopologyEntryInSet`) |
| `src/app/(dashboard)/home/ProviderTopology2D.tsx` | Fork's 2D renderer component (consumed by `BuiltinReactFlowRenderer`) |
| `tests/unit/atomic-topology/`, `tests/unit/telemetry/`, `tests/unit/topology/` | 100 test files (node:test + vitest UI tests) |

## Host integration (vanilla app)

The plugin is **client-side dashboard UI**, not a server-side `plugin.json`
package — vanilla's `src/lib/plugins/` runtime (manifest/scanner/hooks) cannot
host a React renderer. Integration = vendoring + aliases:

1. **Vendor** `src/plugins/atomic-topology/` and `src/shared/topology/` into
   the host app at the same paths.
2. **tsconfig paths**: nothing extra needed if vendored at `src/` — the
   existing `@/* → ./src/*` alias resolves everything.
3. **Host files the plugin needs from the app** (fork-only in vanilla):
   - `src/app/(dashboard)/home/topologyUtils.ts` — replace with the fork
     version shipped here (superset of vanilla's exports; additive, safe).
   - `src/app/(dashboard)/home/ProviderTopology2D.tsx` — shipped here; the
     fork's `BuiltinReactFlowRenderer` imports it.
4. **Dependencies** (add to host `package.json`): `three@0.186.1`,
   `@react-three/fiber@9.8.1`. Both are already pinned in the fork.
5. **Mount point**: the fork hosts via
   `src/app/(dashboard)/dashboard/HomeProviderTopologySection.tsx` (dynamic
   import of `../home/ProviderTopology`, `ssr: false`) — vanilla already has
   this file with the same shape; the fork's version additionally wires
   `groupEntriesByDevice` from `@/shared/topology/domain/fleetInventory` and
   the renderer-preference selector. Port the fork version of that one file.
6. **Server-side seam** (telemetry provider `omniroute.ts`): imports
   `@omniroute/open-sse/utils/generationThroughput` and dynamically imports
   `open-sse/services/rateLimitManager` + `requestDedup.ts` — all three exist
   in vanilla v3.8.52 at the same paths.

## Test / typecheck

```bash
# against a host checkout (vanilla or fork): node_modules + tsconfig paths
# must resolve @/* and @omniroute/open-sse/* — run from the host repo root:
node --import tsx/esm --test tests/unit/atomic-topology/*.test.ts \
  tests/unit/telemetry/*.test.ts tests/unit/topology/*.test.ts
```

UI tests (`tests/unit/topology/*.test.tsx`, vitest) require the host's vitest
config + jsdom; they are ported as-is and run inside the host repo.

## Provenance

- Extracted 2026-12-18 from `celesrenata/OmniRoute` `release/v3.8.52`
  (OR-ATOM-001…010 pipeline; renderer registry M1, scene M3/M4, quality T10.5e).
- Targets vanilla `v3.8.52` (`ad6f33f66`) — verified: every `@/` import inside
  the closure resolves to either (a) files inside this package, or (b) host
  files that exist in vanilla at the same path, or (c) the two fork-only host
  files shipped here.
- First validation target: `omniroute-beta` deployment (namespace
  `omniroute-beta`, image `3.8.52-beta-*`), per
  `_tasks/superpowers/plans/2026-12-18-vanilla-parity-plugin-migration.md`.