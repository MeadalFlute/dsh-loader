/** 模型适配器声明的推理等级，ID 保持原样传给宿主。 */
export interface ConfigReasoningEffort {
    id: string;
    name: string;
    description?: string;
}
/** 模型目录中的单个模型及其推理能力。 */
export interface ConfigModelOption {
    id: string;
    name: string;
    description?: string;
    reasoning?: {
        efforts: readonly ConfigReasoningEffort[];
        defaultEffort?: string;
    };
}
/** 同一提供商的模型分组。 */
export interface ConfigModelGroup {
    id: string;
    name: string;
    models: readonly ConfigModelOption[];
}
/** 当前宿主成功加载的模型，以及互不影响的提供商错误。 */
export interface ConfigModelList {
    groups: readonly ConfigModelGroup[];
    failures: readonly {
        id: string;
        name: string;
        message: string;
    }[];
}
/** 读取模型目录；取消后消费者必须丢弃迟到结果。 */
export type ConfigModelSource = (signal: AbortSignal) => Promise<ConfigModelList>;
interface ModelContext {
    get?(name: string): unknown;
    inject?(names: string[], callback: (scope: ModelContext) => unknown): unknown;
    effect?(fn: () => (() => void) | void): unknown;
}
/** 通过 loader 已适配的 connection.api 读取目录，连接随 Cordis 注入和卸载更新。 */
export declare function createConfigModelSource(ctx: ModelContext): ConfigModelSource;
export {};
