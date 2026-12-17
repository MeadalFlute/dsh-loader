import { createSessionHost } from './adapters/session-host.js';
/** 稳定错误码便于调用方区分忙碌、需要重启以及存储失败。 */
export class SessionHostError extends Error {
    code;
    constructor(code, message, options) {
        super(message, options);
        this.code = code;
        this.name = 'SessionHostError';
    }
}
/** 创建 facade 并立即安装生命周期捕获；调用方应在宿主初始化时等待 ready。 */
export function createSessionsAPI(ctx, options = {}) {
    return createSessionHost(ctx, options);
}
//# sourceMappingURL=sessions.js.map