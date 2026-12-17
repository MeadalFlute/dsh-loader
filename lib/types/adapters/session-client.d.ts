import type { SessionClient } from '../session-client.js';
export declare const cordisRoot: unique symbol;
/** 仅依赖 Cordis 的公开服务读取与生命周期入口。 */
export interface SessionClientContext {
    readonly [cordisRoot]?: SessionClientContext;
    readonly root?: SessionClientContext;
    get(name: string): unknown;
    provide?(name: string, value: unknown): unknown;
    effect?(effect: () => (() => void)): unknown;
}
/** 用公开注册方法包装官方消息 renderer，保留其所有注入参数与子槽声明。 */
export declare function createSessionAdapter(ctx: SessionClientContext): SessionClient;
