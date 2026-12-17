import { BOOT_ALIAS_IDS_FLAG } from './version.js';
import { AliasTable, ResourceScope, type ResourceOwner } from './lifecycle.js';
import { type BootDescriptor } from './bootstrap.js';
export { installSettingsFetchInterceptor } from './adapters/client-settings-bridge.js';
/** Browser-only globals dshloader relies on (typed loosely so the module compiles without DOM lib). */
type FetchImpl = (input: any, init?: any) => Promise<{
    clone(): {
        json(): any;
    };
    json(): any;
}>;
interface DshLoaderWindowLike {
    fetch: FetchImpl;
    location?: {
        origin?: string;
    };
    Response?: new (body?: string, init?: {
        status?: number;
        headers?: Record<string, string>;
    }) => any;
    __ModuleLoader__?: {
        load(handoff: {
            id: string;
            factory: (require: (spec: string) => any) => any;
        }): unknown;
    };
    __DSHLOADER_VERSION__?: string;
    __DSHLOADER_BOOT__?: BootDescriptor;
    __DSHLOADER_ALIAS_MAP__?: Map<string, string>;
    __DSHLOADER_CONFIG__?: {
        exposeAllNamespaces?: boolean;
    };
    __dshNativeRequire__?: (spec: string) => any;
    __dshLoader__?: unknown;
    /** Alias ids the boot injection (src/boot-injection.ts) already registered. */
    [BOOT_ALIAS_IDS_FLAG]?: string[];
}
declare global {
}
/** The client module-system surface legacy plugins read off `window.__DSH_MODULES__`. */
interface DshModulesLike {
    import(specifier: string): Promise<unknown>;
}
/**
 * Compatibility shim: mount `window.__DSH_MODULES__` for plugins that read the
 * client module system off the global.
 *
 * dsh ≤ 0.1.0-rc.7 set `globalThis.__DSH_MODULES__ = <ClientModuleSystem>`
 * during web boot; 0.1.0-rc.8+ stopped exposing it globally and instead hands
 * the same instance to the cordis client loader as `ctx.loader.internal`.
 * Plugins built against the old global (e.g. dsh-better-sidebar's lazy chunks)
 * break with "client module system unavailable" on the new versions. dshloader
 * bridges the gap so those plugins need no change across every dsh version:
 * when the global is missing but the cordis loader carries the module system,
 * mirror it back onto the global.
 *
 * Returns true when the global is present after this call (either it already
 * was, or we just mirrored it).
 */
export declare function ensureDshModulesGlobal(win: DshLoaderWindowLike, ctx: {
    loader?: {
        internal?: DshModulesLike;
    };
} | undefined): boolean;
export declare class ModuleNotFoundError extends Error {
    specifier: string;
    constructor(specifier: string);
}
interface CreateClientAPIOpts {
    dshVersion?: string;
    adapterVersion?: string;
    moduleAliases?: Record<string, string>;
    aliasTable?: AliasTable;
    resources?: ResourceScope;
    packageAliases?: Map<string, string> | Record<string, string>;
    requireImpl?: (spec: string) => any;
    fetchBridge?: {
        describe: () => Promise<any>;
        write: (mode: string, payload: object) => Promise<any>;
    };
    clientCtx?: {
        get?: (name: string) => any;
    };
}
/**
 * Build the `window.__dshLoader__` API object.
 */
export declare function createClientAPI(opts?: CreateClientAPIOpts): {
    version: string;
    dshVersion: string | undefined;
    adapterVersion: string | undefined;
    require(specifier: string): any;
    registerModuleAlias(alias: string, target: string, owner?: ResourceOwner): () => void;
    /**
     * Register a package-name alias for the client module loader's
     * require(). When a plugin's bundle calls require('@old/pkg-name'),
     * the loader's wrapped require remaps it to '@new/pkg-name' before
     * hitting the module table. This lets dsh rename client packages
     * across versions without forcing plugin bundles to rebuild.
     */
    registerPackageAlias(oldName: string, newName: string, owner?: ResourceOwner): () => void;
    /**
     * Read a client-side cordis service by name.
     * Proxies to `clientCtx.get(name)` — the same ctx.get plugins use
     * inside their client `apply(ctx)`, but exposed through the stable
     * dshloader surface so plugins don't depend on the cordis context
     * shape directly.
     *
     * Only available when dshloader's client apply() received a ctx
     * (cordis client boot). Returns undefined when ctx is not wired.
     */
    services: {
        get(name: string): any;
    };
    rpc: {
        settings: {
            describe: () => Promise<any>;
            update: (ns: string, section: unknown) => Promise<any>;
            replace: (ns: string, section: unknown) => Promise<any>;
            mutate: (ns: string, ops: unknown) => Promise<any>;
        };
    } | undefined;
};
interface InstallClientOpts {
    boot?: BootDescriptor;
    window?: DshLoaderWindowLike;
    dshVersion?: string;
    exposeAllNamespaces?: boolean;
    requireImpl?: (spec: string) => any;
    hostBridgePrefix?: string;
    packageAliases?: Record<string, string>;
    clientCtx?: {
        get?: (name: string) => any;
    };
    /**
     * cordis effect hook (`ctx.effect`): the load wrapper and fetch
     * interceptor register their disposers through it so fiber unload / HMR
     * tears the patches down instead of leaking them. Absent in bare test
     * environments, where patches simply live for the process.
     */
    effect?: (fn: () => (() => void) | void) => unknown;
    /** 在模块公开入口加载时安装版本适配，不改变其他模块。 */
    decorateModule?: (id: string, module: unknown) => unknown;
}
/** The host selects the adapter; every install shares one alias table. */
export declare function installClient(opts?: InstallClientOpts): ({
    version: string;
    dshVersion: string | undefined;
    adapterVersion: string | undefined;
    require(specifier: string): any;
    registerModuleAlias(alias: string, target: string, owner?: ResourceOwner): () => void;
    /**
     * Register a package-name alias for the client module loader's
     * require(). When a plugin's bundle calls require('@old/pkg-name'),
     * the loader's wrapped require remaps it to '@new/pkg-name' before
     * hitting the module table. This lets dsh rename client packages
     * across versions without forcing plugin bundles to rebuild.
     */
    registerPackageAlias(oldName: string, newName: string, owner?: ResourceOwner): () => void;
    /**
     * Read a client-side cordis service by name.
     * Proxies to `clientCtx.get(name)` — the same ctx.get plugins use
     * inside their client `apply(ctx)`, but exposed through the stable
     * dshloader surface so plugins don't depend on the cordis context
     * shape directly.
     *
     * Only available when dshloader's client apply() received a ctx
     * (cordis client boot). Returns undefined when ctx is not wired.
     */
    services: {
        get(name: string): any;
    };
    rpc: {
        settings: {
            describe: () => Promise<any>;
            update: (ns: string, section: unknown) => Promise<any>;
            replace: (ns: string, section: unknown) => Promise<any>;
            mutate: (ns: string, ops: unknown) => Promise<any>;
        };
    } | undefined;
} & {
    boot: BootDescriptor;
    dispose: () => void;
}) | undefined;
export declare const name = "@dsh-plugin/dsh-loader";
export declare const inject: string[];
export declare function apply(ctx: {
    get?: (name: string) => any;
    loader?: {
        internal?: DshModulesLike;
    };
    effect?: (fn: () => (() => void) | void) => unknown;
}): void;
