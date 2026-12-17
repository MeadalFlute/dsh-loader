import type { ResourceOwner } from './lifecycle.js';
export type ConfigValue = null | boolean | number | string | ConfigValue[] | {
    [key: string]: ConfigValue;
};
export type ConfigValues = Record<string, ConfigValue>;
/** 模型路由与可选推理等级，等级 ID 由模型提供商定义。 */
export type ConfigModelValue = {
    provider: string;
    model: string;
    reasoningEffort?: string;
};
export interface ConfigField {
    type: 'text' | 'textarea' | 'password' | 'number' | 'boolean' | 'select' | 'multiselect' | 'model' | 'object' | 'array' | 'group';
    key?: string;
    label: string;
    description?: string;
    default?: ConfigValue;
    /** 布尔字段缺失时，优先使用同层已有布尔字段的值。 */
    defaultFrom?: string;
    required?: boolean;
    min?: number;
    max?: number;
    pattern?: string;
    options?: {
        label: string;
        value: string | number;
    }[];
    /** Transient panel selections only. Paths are relative to the saved config or operation value. */
    optionsFrom?: {
        config: string[];
        path?: never;
        operation?: never;
        label?: string[];
        value?: string[];
    } | {
        operation: string;
        path?: string[];
        config?: never;
        label?: string[];
        value?: string[];
    };
    fields?: ConfigField[];
    item?: ConfigField;
    /** 保留配置校验与持久化，由自定义管理面板提供编辑入口。 */
    hidden?: boolean;
    /** group 内嵌的临时操作面板 ID，不增加配置数据层级。 */
    panel?: string;
    visibleWhen?: {
        path: string[];
        equals: ConfigValue;
    };
    /** 布尔开关按草稿值禁用，保留字段值及校验。 */
    disabledWhen?: {
        path: string[];
        equals: boolean;
    };
    /** Group/object presentation only; defaults to a fixed, expanded fieldset. */
    collapsible?: boolean;
    /** Initial UI state when collapsible=true; never stored as a config value. */
    defaultCollapsed?: boolean;
    /** Optional client-registered editor for this persisted field. UI code stays in the client plugin. */
    dialog?: {
        id: string;
        label?: string;
    };
}
export interface ConfigTemplate {
    id: string;
    packageName: string;
    rowId?: string;
    title: string;
    description?: string;
    fields: ConfigField[];
    panels?: ConfigPanel[];
}
/** A panel owns a page-local draft, independent of persisted configuration. */
export interface ConfigPanel {
    id: string;
    title: string;
    description?: string;
    custom?: boolean;
    /**
     * Persisted path (from the configuration root) a custom panel edits.
     *
     * Declaring it turns the panel into a draft-bound editor: it receives that
     * field's draft value plus a setter, so its edits are committed by the
     * card's own Save button under the same revision instead of a separate
     * write. Omit it to keep the page-local draft and per-panel operations.
     */
    field?: string[];
    fields: ConfigField[];
    operations: ConfigOperation[];
}
export interface ConfigResultDisplay {
    type: 'text' | 'markdown' | 'list' | 'json';
    title?: string;
    path?: string[];
    label?: string[];
}
export interface ConfigOperation {
    /** Unique across all panels of this template. */
    id: string;
    /** Top-level draft keys to validate and send; omitted means all panel fields. */
    input?: string[];
    button?: {
        label: string;
        success?: string;
    };
    /** Read operations may run on mount/reconnect, input change or refresh. */
    readOnly?: boolean;
    autoRun?: boolean;
    onChange?: string[][];
    /** Result value paths copied into transient fields after a successful explicit load. */
    fill?: {
        from: string[];
        to: string[];
    }[];
    result?: ConfigResultDisplay[];
    refresh?: string[];
    /** Mutations must send the resource identity and revision obtained from a read. */
    requiresRevision?: boolean;
}
export interface ConfigResource {
    id: string;
    revision: string | number;
}
export interface ConfigOperationRequest {
    input: ConfigValues;
    resource?: ConfigResource;
}
export interface ConfigOperationResult {
    value: ConfigValue;
    resource?: ConfigResource | null;
}
export interface ConfigOperationContext<T = ConfigValues> extends ConfigOperationRequest {
    config: ConfigSnapshot<T>;
    signal: AbortSignal;
}
export type ConfigOperationHandler<T = ConfigValues> = (context: ConfigOperationContext<T>) => ConfigOperationResult | Promise<ConfigOperationResult>;
export interface ConfigSnapshot<T = ConfigValues> {
    value: T;
    revision: number;
}
export interface ConfigView extends ConfigSnapshot {
    template: ConfigTemplate;
    defaults: ConfigValues;
    availableOperations?: string[];
}
export interface ConfigHandle<T> {
    get(): ConfigSnapshot<T>;
    update(value: Partial<T>, expectedRevision?: number): Promise<ConfigSnapshot<T>>;
    reset(expectedRevision?: number): Promise<ConfigSnapshot<T>>;
    watch(listener: (snapshot: ConfigSnapshot<T>) => void): () => void;
    registerOperation(id: string, handler: ConfigOperationHandler<T>): () => void;
    dispose(): void;
}
export interface ConfigAPI {
    register<T = ConfigValues>(owner: ResourceOwner, template: ConfigTemplate): Promise<ConfigHandle<T>>;
}
export declare class ConfigError extends Error {
    code: string;
    fields: Record<string, string>;
    constructor(code: string, message: string, fields?: Record<string, string>);
}
export declare function checkJSON(value: unknown, depth?: number): void;
export declare function defineConfig<T extends ConfigTemplate>(template: T): T;
export declare function validateTemplate(template: ConfigTemplate): void;
export declare function findConfigField(fields: ConfigField[], path: string[]): ConfigField | undefined;
export declare function configAt(value: unknown, path: string[]): ConfigValue | undefined;
export declare function configOptions(field: ConfigField, saved: ConfigValues, results?: Record<string, ConfigOperationResult>): {
    label: string;
    value: string | number;
}[];
export declare function operationFields(fields: ConfigField[], input?: string[]): ConfigField[];
export declare function validateResource(resource: ConfigResource): void;
export declare function fieldDefault(field: ConfigField): ConfigValue;
export declare function defaultsFor(fields: ConfigField[]): ConfigValues;
/** Walks schema-owned values; groups never create an extra data level. */
export declare function mapValues(fields: ConfigField[], input: ConfigValues, map: (field: ConfigField, value: ConfigValue, path: string[]) => ConfigValue, path?: string[]): ConfigValues;
export declare function validateValues(fields: ConfigField[], input: ConfigValues): ConfigValues;
