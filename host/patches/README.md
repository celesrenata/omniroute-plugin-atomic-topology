# Host patches — apply on top of vanilla v3.8.52

These are the ONLY host-app changes required. Each patch was generated as
`git diff <vanilla-v3.8.52> <fork-release/v3.8.52> -- <path>` and contains
only topology-related hunks.

| File | What it does |
|------|-------------|
| `useLiveDashboard.patch` | Adds `LiveRequestLifecycleEvent` + bounded/deduped `lifecycleEvents` stream to `useLiveRequests` (rides the SAME gated WS — no second socket). The Atomic renderer consumes this for bolt/discharge animation. |
| `HomePageClient.patch` | Wires `withProviderNodeEntries` (connectionless provider nodes appear in topology) + passes `connections`/`providerNodes` props to `HomeProviderTopologySection`. |

## Files to COPY (not patch — full replacement or new file)

| From `host/` | To host app | Why |
|---|---|---|
| `src/app/(dashboard)/home/ProviderTopology.tsx` | replace | Fork's renderer-registry host (448 lines): mounts 2D or Atomic renderer, fleet-telemetry poller, demo controller, diagnostics. Vanilla's version is a fixed ReactFlow component with no registry. |
| `src/app/(dashboard)/dashboard/HomeProviderTopologySection.tsx` | replace | Fork version: adds `groupEntriesByDevice` fleet inventory + `useRecentCallLogs` poll + lifecycleEvents passthrough. |
| `src/hooks/useRecentCallLogs.ts` | new | Shared call-log poll hook (consumed by the section above). |
| `src/app/api/telemetry/fleet/route.ts` | new | Server-side fleet telemetry endpoint (management-auth gated). The Atomic renderer's poller calls `GET /api/telemetry/fleet`. |

## Also required (already in `src/` at repo root — vendor into host `src/`)

- `src/plugins/atomic-topology/**` (87 files) — the renderer plugin
- `src/shared/topology/**` (30 files) — registry/types/domain/telemetry
- `src/app/(dashboard)/home/topologyUtils.ts` — REPLACE vanilla's (fork superset)
- `src/app/(dashboard)/home/ProviderTopology2D.tsx` — new (BuiltinReactFlowRenderer dep)

## Dependencies to add to host `package.json`

```json
"three": "0.186.1",
"@react-three/fiber": "9.8.1"
```

## i18n keys (add to `messages/en.json` under `"home"` and `"common"`)

The fork's `ProviderTopology.tsx` uses `t("providerTopologyEmpty")` (common
namespace) and `HomeProviderTopologySection` uses existing `home.*` keys
(`providerTopology`, `activeError`, `topologyLegend*`). Check fork's
`messages/en.json` for the exact key set if the host uses i18n.

## REQUIRED: the scene stylesheet in the host `globals.css`

The plugin ships **no CSS file** — every overlay (scene host backdrop,
per-atom labels, the Lanes/States/Events legend, the Pause/Reset controls,
the hover tooltip) is a bare class name whose presentation lives in the
host's global stylesheet. If you vendor the components but skip this, the
legend/controls render as unstyled, overlapping text on `/home` and the
scene host loses its dark backdrop.

Append the fork's `src/app/globals.css` "Atomic topology scene" block
(`origin/release/v3.8.52` globals.css lines 857-1179, 323 lines) verbatim
to the host `src/app/globals.css`. It defines:

- `.atomic-topology-host`, `.atomic-scene-host`, `.atomic-scene-canvas`
- `.atomic-labels__row` / `--projected` / `--roster` (label chips)
- `.atomic-legend` + `__section` / `__item` / `__swatch` / `__note`
- `.atomic-controls` + `__btn` / `__icon` / `__check` / `--paused`
- `.atomic-tooltip` + `__header`

Classes emitted but styled inline in the components (no globals.css rule
needed): `atomic-overlays`, `atomic-scene-empty`, `atomic-detail`,
`atomic-telemetry-status`, `atomic-telemetry-diagnostics`,
`atomic-controls--live`.

Regression guard: the host repo ships
`tests/unit/atomic-topology-globals-css.test.ts` — keep it; it fails if
any load-bearing selector or emitted `atomic-*` class goes unstyled.
