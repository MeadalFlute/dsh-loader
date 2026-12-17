/**
 * 按宿主认证入口包装具备本机属主权限的路由。
 * 各版本都由宿主执行 Host、Origin 与身份检查；新版另明确拒绝非属主 Peer。
 */
export function ownerRoute(connection, route) {
    return {
        ...route,
        auth: 'required',
        handler(request, response, peer) {
            let rejection;
            if (request.headers['sec-fetch-site'] === 'cross-site') {
                rejection = 403;
            }
            else {
                if (!peer) {
                    const current = typeof connection === 'function' ? connection() : connection;
                    const admission = current?.admit?.(request);
                    if (admission && 'rejection' in admission) {
                        rejection = admission.rejection;
                    }
                    else {
                        peer = admission?.peer;
                    }
                }
                if (rejection === undefined) {
                    if (!peer?.signal || !peer.principal) {
                        rejection = 503;
                    }
                    else if (peer.signal.aborted) {
                        rejection = 401;
                    }
                    else if (peer.principal.kind !== 'owner') {
                        rejection = 403;
                    }
                }
            }
            if (rejection !== undefined) {
                response.writeHead(rejection, { 'cache-control': 'no-store' });
                response.end();
                return;
            }
            return route.handler(request, response);
        },
    };
}
/** Every supported patch authenticates browser HTTP through Connection. */
export function browserAccess(ctx) {
    return (request, response) => {
        const connection = ctx.get('connection');
        if (typeof connection?.authorizeIndex !== 'function') {
            response.writeHead(503, { 'content-type': 'application/json', 'cache-control': 'no-store' });
            response.end(JSON.stringify({ ok: false, code: 'auth-unavailable', message: 'Host browser authentication is unavailable' }));
            return false;
        }
        return connection.authorizeIndex(request, response);
    };
}
/** 0.2.3+ no longer exposes Connection.authorizeIndex. Use host WebServer
 * admission (its Host/Origin and auth provider checks), and refuse an absent
 * or aborted authenticated Peer even if a future host changes route dispatch.
 */
export function registerNativeProtectedConfigRoute(ctx) {
    return (prefix, handler) => {
        const webServer = ctx.get('webServer');
        if (typeof webServer?.register !== 'function')
            throw new Error('dshloader: native protected route unavailable');
        return webServer.register({
            kind: 'prefix', path: prefix, auth: 'required',
            handler(request, response, peer) {
                if (peer?.signal?.aborted !== false) {
                    response.writeHead(503, { 'content-type': 'application/json', 'cache-control': 'no-store' });
                    response.end(JSON.stringify({ ok: false, code: 'auth-unavailable', message: 'Host browser authentication is unavailable' }));
                    return;
                }
                return handler(request, response);
            },
        });
    };
}
//# sourceMappingURL=http-access.js.map