import type { CordisContext } from '../types.js';
/** 生效的 npm 仓库配置及用于并发校验的宿主配置快照。 */
export interface PluginRegistrySnapshot {
    readonly revision: string;
    readonly registry: string | null;
    readonly resolved: string | null;
    readonly fallbackRegistries: readonly string[];
}
/** 使用宿主的配置编辑器和插件管理器共用的文件锁。 */
export interface ProfileAPI {
    /** 读取本进程启动所用的配置档目录。 */
    readonly directory: string;
    /** 读取配置档的首选仓库及回退顺序。 */
    readPluginRegistries(): Promise<PluginRegistrySnapshot>;
    /** 只更新仓库顺序；配置在读取后变化时拒绝写入。 */
    writePluginRegistries(expectedRevision: string, registry: string, fallbackRegistries: readonly string[]): Promise<void>;
    /** 在宿主插件安装、卸载和构建审批共用的锁内执行文件变更。 */
    withPackageLock<T>(operation: () => T | Promise<T>, options?: {
        waitMs?: number;
    }): Promise<T>;
    /** 使用宿主的原子替换实现写入完整文件内容。 */
    writeFileAtomic(filename: string, content: string, options: {
        mode: number;
    }): Promise<void>;
}
export declare function createProfileAPI(ctx: CordisContext): ProfileAPI;
