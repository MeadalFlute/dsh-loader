import type { ConfigAPI, ConfigHandle, ConfigOperationRequest, ConfigOperationResult, ConfigTemplate, ConfigValues, ConfigView } from '../config.js';
import { type ResourceOwner } from '../lifecycle.js';
export declare class ConfigStore implements ConfigAPI {
    private profileDir;
    private entries;
    private loading;
    private pending;
    private listeners;
    private closed;
    constructor(profileDir: string | undefined);
    subscribe(listener: () => void): () => void;
    private emit;
    private entry;
    register<T = ConfigValues>(owner: ResourceOwner, input: ConfigTemplate): Promise<ConfigHandle<T>>;
    private closeEntry;
    /** No deadline: callers/owners cancel through AbortSignal, including long model downloads. */
    invoke(id: string, operationId: string, request: ConfigOperationRequest, signal?: AbortSignal): Promise<ConfigOperationResult>;
    private commit;
    private redact;
    read(id: string): ConfigView;
    list(): ConfigView[];
    private decode;
    write(id: string, value: ConfigValues, expectedRevision: number): Promise<ConfigView>;
    reset(id: string, expectedRevision: number): Promise<ConfigView>;
    dispose(): void;
}
