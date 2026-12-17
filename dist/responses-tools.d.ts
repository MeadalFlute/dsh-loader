/** 将可信的持久化声明映射到 Responses input，保持历史位置和顶层参数不变。 */
export interface ResponsesFunctionTool {
    readonly type: 'function';
    readonly name: string;
    readonly description: string;
    readonly parameters: Readonly<Record<string, unknown>>;
    readonly strict: false;
}
/** 与消息共同持久化的版本化声明，供恢复和重放使用。 */
export interface ResponsesToolAddition {
    readonly version: 1;
    readonly id: string;
    readonly tools: readonly ResponsesFunctionTool[];
}
/** 将可信消息身份、完整正文和结构化声明绑定为同一投影记录。 */
export interface ResponsesToolAdditionRecord {
    readonly messageId: string;
    readonly sourceKind: string;
    readonly text: string;
    readonly addition: ResponsesToolAddition;
}
/** 仅暴露公共请求信息，路由匹配无需读取适配器私有字段。 */
export interface ResponsesToolRequest {
    readonly provider: string;
    readonly model: string;
    readonly sessionId?: string;
    readonly purpose?: string;
    readonly messages: readonly unknown[];
    readonly signal?: AbortSignal;
}
/** 返回本插件拥有的声明；undefined 表示此请求不参与转换。 */
export type ResponsesToolProjector = (request: ResponsesToolRequest) => readonly ResponsesToolAdditionRecord[] | undefined;
/** Controls how trusted historical declarations reach the HTTP request. */
export interface ResponsesToolProjectionOptions {
    /** Keep the serialized top-level function definition when a persisted addition uses the same name. */
    readonly preferTopLevel?: boolean;
}
/** 标识只用于精确定位已验证消息，不从标识附近推断 schema。 */
export declare function responsesToolMarker(id: string): string;
/** 每次 llm/stream 独享一份映射；重试复用已验证的 input，不能跨请求继承。 */
export declare class ResponsesToolProjection {
    private readonly records;
    private readonly projectedInputs;
    private readonly preferTopLevel;
    /** 快照并验证可信来源，后续重试不再读取可变插件状态。 */
    constructor(messages: readonly unknown[], records: readonly ResponsesToolAdditionRecord[], options?: ResponsesToolProjectionOptions);
    /** 原位置替换声明，保留其它参数；已验证的输出允许原样重试。 */
    rewrite(body: string): string;
}
