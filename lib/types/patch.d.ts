/** Function patches remain inert even when a foreign wrapper retains them. */
import type { ResourceOwner } from './lifecycle.js';
export interface PatchHandle {
    dispose(): void;
    /** Active even when a foreign wrapper has been installed on top. */
    readonly active: boolean;
    readonly original: unknown;
}
export interface PatchOptions {
    id?: string;
    owner?: ResourceOwner;
}
export declare function patchSlot<T = unknown>(target: object, key: PropertyKey, wrap: (original: T) => T, options?: PatchOptions): PatchHandle;
export declare function isPatched(target: object, key: PropertyKey): boolean;
export declare function patchIdOf(target: object, key: PropertyKey): string | undefined;
export interface PatchAPI {
    method<T extends object, K extends keyof T>(target: T, key: K, wrap: (original: T[K]) => T[K], options?: PatchOptions): PatchHandle;
    global<T = unknown>(key: PropertyKey, wrap: (original: T) => T, options?: PatchOptions & {
        scope?: object;
    }): PatchHandle;
    slot: typeof patchSlot;
    isPatched: typeof isPatched;
    patchIdOf: typeof patchIdOf;
}
export declare function createPatchAPI(owner?: ResourceOwner): PatchAPI;
