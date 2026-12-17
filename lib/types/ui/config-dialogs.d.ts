import * as React from 'react';
import { type ConfigValue, type ConfigView } from '../config.js';
import type { ConfigClient } from '../config-client.js';
import { type ResourceOwner } from '../lifecycle.js';
export type ConfigDialogReader<T> = (signal: AbortSignal) => T | Promise<T>;
export interface ConfigDialogSession<T> {
    readonly value: T;
    readonly saving: boolean;
    readonly error: string;
    readonly errors: Record<string, string>;
    /** A controlled UI can supply its value directly; an uncontrolled editor can register a reader. */
    setValue(value: T): void;
    setReader(reader: ConfigDialogReader<T>): () => void;
    /** Persist this field through config-api; keep the dialog open. Concurrent calls share one promise. */
    save(): Promise<ConfigView>;
    close(): void;
}
export type ConfigDialogProps<T> = ConfigDialogSession<T>;
export interface ConfigDialogOptions<T> {
    id: string;
    configId: string;
    field: string[];
    title: string;
    component: React.ComponentType<ConfigDialogProps<T>>;
}
export interface ConfigDialogHandle<T> {
    open(): Promise<ConfigDialogSession<T>>;
    save(): Promise<ConfigView>;
    close(): void;
    dispose(): void;
}
/** 自定义管理面板复用宿主配置快照及带鉴权、并发校验和取消能力的客户端。 */
export interface ConfigPanelProps {
    view: ConfigView;
    client: ConfigClient;
    /**
     * 模板声明 `field` 时，该路径当前的草稿值；改动随配置卡片的“保存”一起提交。
     * 未绑定字段的面板没有这两个属性，仍自行保存。
     */
    value?: ConfigValue;
    /** 替换该草稿值；只改草稿，不直接写磁盘。 */
    setValue?(value: ConfigValue): void;
}
/** id 对应配置模板中声明 custom:true 的临时面板。 */
export interface ConfigPanelOptions {
    id: string;
    configId: string;
    component: React.ComponentType<ConfigPanelProps>;
}
export interface ConfigDialogsAPI {
    registerPanel(owner: ResourceOwner, options: ConfigPanelOptions): () => void;
    panelComponent(configId: string, id: string): React.ComponentType<ConfigPanelProps> | undefined;
    registerDialog<T = ConfigValue>(owner: ResourceOwner, options: ConfigDialogOptions<T>): ConfigDialogHandle<T>;
    openDialog(configId: string, id: string, field: string[]): Promise<ConfigDialogSession<unknown>>;
    hasDialog(configId: string, id: string, field: string[]): boolean;
    subscribe(listener: () => void): () => void;
    dispose(): void;
}
/** UI functions live only in the browser registry; host templates remain JSON. */
export declare function createConfigDialogs(client: ConfigClient): ConfigDialogsAPI;
