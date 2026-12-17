interface SettingsWindow {
    fetch: (input: any, init?: any) => Promise<{
        clone(): {
            json(): any;
        };
        json(): any;
    }>;
    location?: {
        origin?: string;
    };
    Response?: new (body?: string, init?: {
        status?: number;
        headers?: Record<string, string>;
    }) => any;
}
/**
 * Fetch interceptor for settings namespace whitelist bypass (fix 5, path 2).
 * Mirrors dsh-upstream-fixes/lib/client.js (127-223).
 *
 * - /api/settings.describe: merge non-whitelisted namespaces from the host
 *   bridge into the official response (rpcId/official fields preserved).
 * - /api/settings.{update,mutate,replace}: route writes for namespaces the
 *   official proxy does NOT expose through the host bridge, and rebuild the
 *   response envelope as `{ type: 'server-response', rpcId, result }` so the
 *   official client can correlate the response with the request.
 */
export declare function installSettingsFetchInterceptor(win: SettingsWindow, bridgePrefix?: string): () => void;
export {};
