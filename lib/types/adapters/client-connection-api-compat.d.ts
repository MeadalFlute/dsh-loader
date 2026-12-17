/** The legacy RPC proxy property checked on the connection handle. */
export declare const CONNECTION_SERVICE = "connection";
/** The dsh ≥ 0.1.2 Typert application-RPC service. */
export declare const REMOTE_SERVICE = "remote";
/** Minimal cordis client context surface this bridge touches. */
export interface ConnectionApiCompatContext {
    get?(name: string): unknown;
    inject?(inject: string[], callback: (ctx: ConnectionApiCompatContext) => unknown): unknown;
    /** 注册连接桥与等待中的请求的清理函数。 */
    effect?(fn: () => (() => void) | void): unknown;
}
/** Bare RpcResult the 0.1.2 Typert remote resolves to. */
export interface RpcResultOk<T> {
    ok: true;
    value: T;
}
export interface RpcResultError {
    ok: false;
    error: {
        code: string;
        message: string;
        details?: unknown;
    };
}
export type RpcResult<T> = RpcResultOk<T> | RpcResultError;
/** The legacy 0.1.1 response envelope consumers unwrap with `valueOf`. */
export interface RpcResponse<T> {
    result: RpcResult<T>;
}
interface LlmProviderInfoLike {
    id: string;
    label?: string;
}
interface LlmConfigurableProviderLike {
    provider: string;
    displayName: string;
    settingsNs: string;
    settingsPath?: readonly string[];
    declared?: boolean;
}
/** The remote namespaces this bridge adapts. */
interface RemoteLike {
    llm?: {
        listProviders?(): Promise<RpcResult<readonly LlmProviderInfoLike[]>>;
        listConfigurableProviders?(): Promise<RpcResult<readonly LlmConfigurableProviderLike[]>>;
    };
    session?: {
        modelCatalog?(): Promise<RpcResult<unknown>>;
    };
    settings?: {
        describe?(): Promise<RpcResult<SettingsDescribeLike>>;
        /** 0.1.2: merge a patch into the namespace's stored user section. */
        update?(ns: string, patch: Record<string, unknown>, expectedRevision?: number): Promise<RpcResult<unknown>>;
        /** 0.1.2: replace the namespace's stored user section wholesale. */
        replace?(ns: string, section: Record<string, unknown>, expectedRevision?: number): Promise<RpcResult<unknown>>;
        mutate?(ns: string, ops: readonly unknown[], expectedRevision?: number): Promise<RpcResult<unknown>>;
    };
}
interface SettingsNamespaceViewLike {
    ns: string;
    user?: unknown;
    revision?: number;
}
interface SettingsDescribeLike {
    namespaces: readonly SettingsNamespaceViewLike[];
    writable?: boolean;
}
/**
 * Build the legacy `connection.api` proxy over a 0.1.2 `ctx.remote` face.
 * Namespaces or methods missing from the remote degrade to a `transport`
 * failure response rather than a synchronous throw, so one absent method does
 * not take down the whole proxy.
 */
export declare function buildLegacyApiProxy(remote: RemoteLike, ready?: Promise<void>): Record<string, unknown>;
/**
 * 在连接句柄上安装稳定的旧版 API；网络就绪只影响请求，不阻塞插件激活。
 * 原生 API 存在时直接复用，宿主仍支持旧接口期间保留此桥。
 * @param ctx - 连接桥所属的客户端上下文。
 * @param onReady - API 可读取时调用一次，不等待远程服务。
 * @returns 是否已在返回前通知 API 就绪。
 */
export declare function installConnectionApiCompat(ctx: ConnectionApiCompatContext, onReady: () => void): boolean;
export {};
