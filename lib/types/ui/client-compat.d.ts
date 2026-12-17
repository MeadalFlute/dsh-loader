export type SchemaNode = {
    [key: string]: unknown;
};
export declare function rehydrateSchema(value: unknown): SchemaNode;
export declare function validateDraft(schema: SchemaNode, value: unknown): string | undefined;
export declare function nodeAtPath(schema: SchemaNode, path: readonly string[]): SchemaNode | undefined;
export declare function getPath(value: unknown, path: readonly string[]): any;
export declare function hasPath(value: unknown, path: readonly string[]): boolean;
export declare function setPath(value: Record<string, any>, path: readonly string[], next: unknown): Record<string, any>;
export declare function deletePath(value: Record<string, any>, path: readonly string[]): Record<string, any>;
export declare function sessionRecallLabels(source: unknown): string[];
export declare function contextProvenance(source: unknown): {
    role: 'inject' | 'recall';
    label: string | null;
};
export declare function contextForm(source: unknown): string | null;
export interface HostObservable<T> {
    getSnapshot(): T;
    subscribe(listener: () => void): () => void;
}
export declare function bindSnapshotSelector<T>(source: HostObservable<T>): <R = T>(selector?: (snapshot: T) => R, equal?: (a: R, b: R) => boolean) => R;
export declare function useInvoke(fn: () => Promise<unknown>): [() => void, boolean];
