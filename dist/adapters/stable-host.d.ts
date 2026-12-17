interface StableRuntime {
    version: string;
    adapterId: string;
    modules: Record<string, unknown>;
}
export declare function installStableRuntime(runtime: StableRuntime): () => void;
/** Both ESM and CJS entries resolve explicitly on Node 24.9+. */
export declare function resolveStableModule(name: string): Record<string, any>;
export {};
