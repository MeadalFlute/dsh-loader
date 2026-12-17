import { type ComponentType } from 'react';
import type { SessionObservable } from '../session-client.js';
/** 提交给当前会话的模型选择；省略等级时由宿主采用模型默认行为。 */
export interface ComposerModelSelection {
    provider: string;
    model: string;
    reasoningEffort?: string;
}
/** 模型目录对选择器公开的显示信息和推理能力。 */
export interface ComposerModelOption {
    id: string;
    name: string;
    description?: string;
    reasoning?: {
        efforts: readonly {
            id: string;
            name: string;
            description?: string;
        }[];
        defaultEffort?: string;
    };
}
/** 宿主模型目录按提供商组织的分组。 */
export interface ComposerModelGroup {
    id: string;
    name: string;
    models: readonly ComposerModelOption[];
}
/** 与宿主 `/model` 命令共用的当前会话模型目录状态。 */
export interface ComposerModelSnapshot {
    current: ComposerModelSelection | null;
    retainedEffort?: string;
    routable: boolean | null;
    groups: readonly ComposerModelGroup[];
    failures: readonly {
        id: string;
        name: string;
        message: string;
    }[];
    status: 'idle' | 'loading' | 'ready' | 'selecting' | 'error';
    pending: ComposerModelSelection | null;
    error: string | null;
}
/** 团队功能和宿主已保存的开关状态；关闭已使用的团队前须由调用方确认。 */
export interface ComposerTeamSnapshot {
    available: boolean;
    enabled: boolean;
    requiresDisableConfirmation: boolean;
}
/** 会话级组件参数。写操作失败时拒绝 Promise，投影仍显示宿主实际状态。 */
export interface ComposerModelProps {
    sessionId: string;
    locked: boolean;
    available: boolean;
    directory: SessionObservable<ComposerModelSnapshot>;
    load(): Promise<void>;
    select(selection: ComposerModelSelection): Promise<void>;
    team?: {
        state: SessionObservable<ComposerTeamSnapshot>;
        setEnabled(enabled: boolean): Promise<void>;
    };
}
/** 供模型选择器注册使用的 Cordis 客户端上下文。 */
export interface ComposerModelOwner {
    get(name: string): unknown;
    inject(dependencies: string[], apply: (scope: ComposerModelOwner) => void): {
        dispose(): unknown;
    };
    effect(effect: () => (() => void)): unknown;
}
/** 注册期间替换原生模型选择器，释放后恢复原生组件和它的子插槽。 */
export interface ComposerModel {
    register(owner: ComposerModelOwner, component: ComponentType<ComposerModelProps>): () => void;
}
/** 将宿主模型选择插槽和会话投影适配为与 DSH 版本无关的组件参数。 */
export declare function createComposerModel(): ComposerModel;
