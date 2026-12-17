/** Tracks resources even when async setup finishes after disposal. */
export declare class ResourceScope {
    private closed;
    private resources;
    get disposed(): boolean;
    add(dispose: () => void): () => void;
    dispose: () => void;
}
export interface ResourceOwner {
    effect(fn: () => (() => void) | void): unknown;
}
export declare function ownedScope(owner?: ResourceOwner): ResourceScope;
/** Registration tokens make out-of-order removal independent of value equality. */
export declare class AliasTable {
    readonly values: Map<string, string>;
    private registrations;
    register(entries: Record<string, string>): () => void;
    private refresh;
}
