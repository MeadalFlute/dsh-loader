import type { ConfigOperationRequest, ConfigOperationResult, ConfigValues, ConfigView } from './config.js';
export interface ConfigClient {
    list(): Promise<ConfigView[]>;
    read(id: string): Promise<ConfigView>;
    update(id: string, value: ConfigValues, expectedRevision: number, signal?: AbortSignal): Promise<ConfigView>;
    reset(id: string, expectedRevision: number): Promise<ConfigView>;
    invoke(id: string, operation: string, request: ConfigOperationRequest, signal?: AbortSignal): Promise<ConfigOperationResult>;
    subscribe(listener: () => void): () => void;
    dispose(): void;
}
interface EventStream {
    addEventListener(name: string, listener: () => void): void;
    close(): void;
}
export declare function createConfigClient(fetch: (url: string, init?: any) => Promise<any>, createEvents?: (url: string) => EventStream, prefix?: string): ConfigClient;
export {};
