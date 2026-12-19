/**
 * atomic-topology — runtime plugin entry (dependency-free status probe).
 *
 * This package is a SOURCE-TREE artifact, not a sandboxed-runtime plugin.
 * The atomic renderer is a React/WebGL2 component tree (src/plugins/
 * atomic-topology/) that mounts into the home page's topology card and
 * rides the shared topology contract (src/shared/topology/) — UI code the
 * child-process plugin runtime cannot host. On the celesrenata fork it
 * ships COMPILED-IN (listed in src/lib/plugins/builtinExtensions.ts; the
 * 2D/Atomic switch lives on the home page topology card).
 *
 * On a VANILLA build, install by vendoring the source tree (preserving the
 * @/plugins/atomic-topology/* and @/shared/topology/* import paths) and
 * applying host/patches/ (see host/patches/README.md). This runtime entry
 * only reports that contract so the marketplace install is honest instead
 * of silently inert.
 */

export default {
  name: "atomic-topology",

  onActivate(payload) {
    console.log(
      `[atomic-topology] activated (v${payload?.version ?? "?"}) — source-tree artifact. ` +
        `On this fork it is compiled-in (home page topology card, 2D/Atomic toggle). ` +
        `On vanilla: vendor src/ + host/ and apply host/patches/ to mount the WebGL2 renderer.`
    );
  },

  onDeactivate(payload) {
    console.log(`[atomic-topology] deactivated (v${payload?.version ?? "?"})`);
  },
};
