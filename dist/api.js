import { ConfigStore } from './services/config.js';
import { createSessionsAPI } from './sessions.js';
import { createProfileAPI } from './adapters/profile.js';
import { ownedScope } from './lifecycle.js';
// DshLoaderHostAPI construction (design.md §4.1 / §4.4).
//
// `createHostAPI` builds the `ctx.dshLoader` object exposed to other plugins.
// Each capability (settings / web / services) is constructed from the active
// adapter's overrides when present, otherwise from the default stable impl in
// src/services/*.ts. The adapter's `apply()` is invoked separately by the
// bundle entry (src/index.ts) so service aliases / bridge routes register via
// cordis effects and auto-recycle on fiber unload (design.md §4.4).
import { LOADER_VERSION } from './version.js';
import { createSettingsAPI } from './services/settings.js';
import { createWebAPI } from './services/web.js';
import { createServicesAPI } from './services/services.js';
import { createRegistryAPI } from './services/registry.js';
import { createLlmAPI } from './services/llm.js';
import { createDshSymbolsAPI } from './services/dsh-symbols.js';
import { createShellFacade, createSandboxFacade } from './services/shell.js';
import { createPatchAPI } from './patch.js';
import { installHostPackageAliases } from './host-aliases.js';
/**
 * @param opts
 */
export function createHostAPI(opts) {
    const { ctx, dshVersion, factory, adapter, exposeAllNamespaces = false, whitelist, registryModules, } = opts;
    const base = {
        version: LOADER_VERSION,
        dshVersion,
        adapterVersion: factory.supports,
    };
    // Adapters may override any capability (design.md §4.4 HostAdapter.{settings,
    // web, services}); otherwise the default stable impl is used.
    const settings = adapter?.settings ??
        createSettingsAPI({ ctx, exposeAllNamespaces, whitelist, module: registryModules?.settings });
    const web = adapter?.web ?? createWebAPI({ ctx });
    const services = adapter?.services ?? createServicesAPI({ ctx });
    // `patch` is environment-agnostic and version-independent (the protocol never
    // touches dsh shapes), so no adapter override seam is needed. `registry` DOES
    // name private dsh shapes, so adapters may replace it wholesale.
    const patch = createPatchAPI(ctx);
    const registry = adapter?.registry ?? createRegistryAPI({ ctx, modules: registryModules });
    const llm = adapter?.llm ?? createLlmAPI({ module: registryModules?.llm, patch });
    const dsh = adapter?.dsh ?? createDshSymbolsAPI({ modules: registryModules });
    // The shell facades name no dsh service shape beyond `ctx.get(...)`, so no
    // adapter override seam exists: the seam difference is DATA (PatchMetadata
    // `shell.seam`), which is exactly what keeps one facade body valid for every
    // patch. The factory's metadata is the only version-dependent input.
    const shell = createShellFacade({ ctx, modules: registryModules, metadata: factory.metadata });
    const sandbox = createSandboxFacade({ ctx, modules: registryModules });
    // Runtime host package-name alias registration. The adapter's apply()
    // installs the static set at boot; this method lets plugins add more
    // aliases at runtime (e.g. for packages the adapter didn't know about).
    // installHostPackageAliases maintains ONE shared hook over a mutable map
    // (Symbol.for-registered), so repeat calls mutate the map in place instead
    // of stacking _resolveFilename wrappers.
    const resources = ownedScope(ctx);
    const registerPackageAlias = async (oldName, newName, owner) => {
        const scope = owner ? ownedScope(owner) : resources;
        return scope.add(await installHostPackageAliases({ [oldName]: newName }));
    };
    let sessions;
    return {
        ...base,
        get sessions() {
            if (!sessions) {
                const loader = ctx.get('loader');
                sessions = createSessionsAPI(ctx, {
                    version: dshVersion,
                    importModule: loader?.import?.bind(loader),
                });
                resources.add(() => sessions?.dispose());
            }
            return sessions;
        },
        config: opts.configStore ?? new ConfigStore(undefined),
        settings,
        web,
        profile: createProfileAPI(ctx),
        services,
        patch,
        registry,
        llm,
        dsh,
        shell,
        sandbox,
        registerPackageAlias,
    };
}
//# sourceMappingURL=api.js.map