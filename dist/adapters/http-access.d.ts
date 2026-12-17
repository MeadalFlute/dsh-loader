import type { IncomingMessage, ServerResponse } from 'node:http';
import type { CordisContext } from '../types.js';
/** 插件自有的 HTTP 路由，不接收身份未知的请求。 */
export interface OwnerRoute {
    kind: 'exact' | 'prefix';
    path: string;
    handler(request: IncomingMessage, response: ServerResponse): void | Promise<void>;
}
type BrowserPeer = {
    principal: {
        kind: string;
    };
    signal: AbortSignal;
};
type ConnectionAdmission = {
    admit?(request: IncomingMessage): {
        peer: BrowserPeer;
    } | {
        rejection: 401 | 403;
    };
};
/**
 * 按宿主认证入口包装具备本机属主权限的路由。
 * 各版本都由宿主执行 Host、Origin 与身份检查；新版另明确拒绝非属主 Peer。
 */
export declare function ownerRoute(connection: ConnectionAdmission | (() => ConnectionAdmission | undefined) | undefined, route: OwnerRoute): {
    kind: 'exact' | 'prefix';
    path: string;
    auth: 'required';
    handler(request: IncomingMessage, response: ServerResponse, peer?: BrowserPeer): void | Promise<void>;
};
/** Every supported patch authenticates browser HTTP through Connection. */
export declare function browserAccess(ctx: CordisContext): (request: IncomingMessage, response: ServerResponse) => boolean;
/** 0.2.3+ no longer exposes Connection.authorizeIndex. Use host WebServer
 * admission (its Host/Origin and auth provider checks), and refuse an absent
 * or aborted authenticated Peer even if a future host changes route dispatch.
 */
export declare function registerNativeProtectedConfigRoute(ctx: CordisContext): (prefix: string, handler: (request: IncomingMessage, response: ServerResponse) => void) => (() => void);
export {};
