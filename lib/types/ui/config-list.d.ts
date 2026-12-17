import type { ConfigClient } from '../config-client.js';
import type { ConfigView } from '../config.js';
interface ConfigListSnapshot {
    status: 'loading' | 'ready' | 'error';
    views: ConfigView[];
    error?: string;
}
/** 配置入口与表单共享列表状态，避免打开详情时重新等待网络请求。 */
export declare class ConfigList {
    private readonly client;
    private snapshot;
    private listeners;
    private release?;
    private generation;
    private lifetime;
    private pending?;
    constructor(client: ConfigClient);
    getSnapshot: () => ConfigListSnapshot;
    subscribe: (listener: () => void) => (() => void);
    refresh: () => void;
    private publish;
}
/** 同一个客户端只维护一份列表快照及失效订阅，最后一个使用者卸载后释放订阅。 */
export declare function configListFor(client: ConfigClient): ConfigList;
export {};
