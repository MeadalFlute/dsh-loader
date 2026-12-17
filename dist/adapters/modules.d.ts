import type { RegistryModules } from '../services/registry.js';
export declare function preloadRegistryModules(importModule?: (specifier: string) => Promise<unknown>, version?: string): Promise<RegistryModules>;
