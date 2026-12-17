import { ConfigStore } from './services/config.js';
import { type RegistryModules } from './services/registry.js';
import type { CordisContext, AdapterFactory, HostAdapter, HostAPI } from './types.js';
/**
 * @param opts
 */
export declare function createHostAPI(opts: {
    ctx: CordisContext;
    dshVersion: string;
    factory: AdapterFactory;
    adapter?: HostAdapter;
    exposeAllNamespaces?: boolean;
    whitelist?: Set<string>;
    hostPackageAliases?: Record<string, string>;
    registryModules?: RegistryModules;
    configStore?: ConfigStore;
}): HostAPI;
