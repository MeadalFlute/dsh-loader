import { LOADER_VERSION } from './version.js';
import { AdapterRegistry } from './registry.js';
import { createHostAPI } from './api.js';
import type { CordisContext, AdapterFactory } from './types.js';
export declare const name = "@dsh-plugin/dsh-loader";
export declare const inject: string[];
interface LoaderConfig {
    exposeAllNamespaces: boolean;
    preferNewestMarketVersion: boolean;
    hostPackageAliases?: Record<string, string>;
    profileDir?: string;
}
/** The npm package name profiles depend on (used by profile detection). */
/** Locate a profile only from this installation's ancestor manifest.
 * Runtime Loader.baseUrl and an explicit profileDir take precedence in applyAdapter.
 * DSH_HOME profile scanning cannot identify the running profile and is never used.
 */
export declare function detectProfileDir(opts?: {
    moduleUrl?: string;
    dshHome?: string;
}): string | undefined;
/**
 * Read the profile-level dshloader config (exposeAllNamespaces etc.).
 * Sources, in priority order (first true wins):
 *   1. process.env.DSHLOADER_EXPOSE_ALL_SETTINGS=1
 *   2. cordis entry config (`- id: dsh-loader` row's `config:`) — per-profile
 *      by construction, the officially sanctioned channel
 *   3. the ACTIVE profile's package.json `dsh.dshloader.exposeAllNamespaces`
 *      (or legacy `dshLoader.settings.exposeAllNamespaces`), located via
 *      {@link detectProfileDir} — never a hardcoded profile name
 */
export declare function readLoaderConfig(opts?: {
    profileDir?: string;
    config?: Partial<LoaderConfig>;
}): LoaderConfig;
interface AdapterSelectionResult {
    registry: AdapterRegistry;
    factory: AdapterFactory;
    mode: 'exact' | 'range' | 'fallback';
    dshVersion: string;
}
/**
 * Build the registry + select an adapter for the current dsh version, without
 * touching the cordis context. Exported for tests and the `info` CLI command.
 */
export declare function selectAdapter(opts?: {
    dshVersion?: string;
    registry?: AdapterRegistry;
    profileDir?: string;
}): AdapterSelectionResult;
/**
 * Apply the selected adapter onto a cordis context and expose the stable API.
 * @param ctx cordis context
 * @returns
 */
export declare function applyAdapter(ctx: CordisContext, opts?: {
    dshVersion?: string;
    config?: Partial<LoaderConfig>;
    registry?: AdapterRegistry;
}): Promise<{
    api: ReturnType<typeof createHostAPI>;
    factory: AdapterFactory;
    mode: string;
    dshVersion: string;
}>;
/** cordis function-plugin entry point. */
export declare function apply(ctx: CordisContext, entryConfig?: Partial<LoaderConfig>): Promise<void>;
export { LOADER_VERSION };
export { SessionHostError } from './sessions.js';
export { ownerRoute, type OwnerRoute } from './adapters/http-access.js';
export type { ProfileAPI, PluginRegistrySnapshot } from './adapters/profile.js';
export type { SessionsAPI, SessionSnapshot, SessionStatus, SessionPendingMessage, SessionChange, SessionExclusive } from './sessions.js';
export type { HostAPI, CordisContext, SettingsAPI, WebAPI, ServicesAPI, HostAdapter, HostAdapterConfig, AdapterFactory } from './types.js';
export type { ResponsesToolAddition, ResponsesToolAdditionRecord, ResponsesToolProjectionOptions, ResponsesToolRequest, ResponsesToolProjector, ResponsesFunctionTool } from './responses-tools.js';
export type { ShellFacade, SandboxFacade, ShellBaseOptions, ShellExecutorClass, ShellSpecLike, SandboxPolicyLike, ConfinedArgvLike, } from './services/shell.js';
export type { ConfigAPI, ConfigHandle, ConfigTemplate, ConfigField, ConfigSnapshot } from './config.js';
