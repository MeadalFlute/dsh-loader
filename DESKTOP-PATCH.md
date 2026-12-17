# Desktop 0.3.0 version-detection patch

This directory is the official npm package
`@dsh-plugin/dsh-loader@2.0.0-dev.45752173879` plus one local compatibility
patch, because the unpatched package cannot activate in the packaged Windows
Desktop app after the DSH 0.3 upgrade.

## Problem

`detectDshVersion()` in `dist/registry.js` first tries
`profile/node_modules/@deepseek-ai/dsh/package.json`, then
`require.resolve('@deepseek-ai/dsh/package.json')` from the loader itself.
In this Desktop profile, `C:/Users/Paper/.dsh/profiles/node_modules` is a set
of legacy junctions from an old CLI checkout. Node therefore resolves DSH
`0.1.1-rc.2`, and loader refuses to start because that is below its minimum
supported version (`0.1.5`).

The packaged Desktop installation actually runs DSH `0.3.0-rc.3` from
`resources/app.asar/dsh`. Its host-side Electron process exposes
`process.resourcesPath`; `DSH_INSTALL_DIR` is available when the process is
launched with the DSH environment.

## Patch

`detectDshVersion()` now adds, before the old profile/require.resolve
fallbacks:

1. `<process.resourcesPath>/app.asar/dsh/node_modules/@deepseek-ai/dsh/package.json`
2. `<DSH_INSTALL_DIR>/package.json` when the environment variable is set.

The existing `DSHLOADER_DSH_VERSION` override still takes precedence. The
change follows the running installation rather than pinning a version literal,
so future Desktop upgrades continue to be detected without editing this patch.

## Scope and risk

- Only `dist/registry.js` detection order was changed; adapters were not edited.
- `0.3.0-rc.3` has no dedicated adapter in this upstream dev release, so the
  registry reports `fallback` to its nearest lower same-major adapter
  (`dsh-0.2.3`) with a warning. That mode is best-effort, not a guarantee of
  full 0.3 compatibility. The updated local plugins use their public 0.3 APIs
  and are smoke-tested separately.
- Upstream source was not available in the npm artifact; this patch is applied
  directly to the emitted JavaScript. `dist/registry.js.map` is left as shipped.
- This is a local fork of the official package, not an upstream release. If
  upstream publishes native Desktop 0.3 support, switch back to that release.
