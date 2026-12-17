/**
 * The dshloader UI surface: virtual slots, the curated icon set, and the base
 * controls, wrapped as one `ui` facade.
 *
 * Consumers reach this at runtime through `@dsh-plugin/dsh-loader/client`, which
 * the DSH client module table resolves by stripping the `/client` suffix to
 * dshloader's registered bundle id — so no alias and no load-order coordination
 * is needed (see docs/ui.md).
 *
 * @module @dsh-plugin/dsh-loader/ui
 */
import { type LayoutFrameState } from './anchors.js';
import { type CreateUiOptions, type UiAPI } from './slots.js';
import { type ConfigClient } from '../config-client.js';
import { type ConfigDialogsAPI } from './config-dialogs.js';
import { type ComposerModel } from './composer-model.js';
export type { ComposerModel, ComposerModelOwner, ComposerModelProps, ComposerModelSelection, ComposerModelSnapshot, ComposerModelGroup, ComposerModelOption, ComposerTeamSnapshot } from './composer-model.js';
export * from './slots.js';
export * from './anchors.js';
export * from './style.js';
export * from './icons.js';
export * from './components.js';
export * from './menu.js';
export * from './config-dialogs.js';
export { Arco } from './arco.js';
export { ModelSelect } from './model-select.js';
export type { ModelSelectProps } from './model-select.js';
export { Scrollbar, type ScrollbarProps } from './scrollbar.js';
export { default as Markdown } from 'react-markdown';
export type { ConfigModelSource, ConfigModelList, ConfigModelGroup, ConfigModelOption, ConfigReasoningEffort } from './config-model-source.js';
/** The `ui` facade plus the built-in anchor helpers. */
export interface DshLoaderUi extends UiAPI {
    config: ConfigDialogsAPI;
    /** 已挂载的配置桥接客户端，供插件读取和订阅自己的配置。 */
    configClient?: ConfigClient;
    /** 在 DSH Web 输入栏替换原生模型选择器。 */
    composerModel: ComposerModel;
    /** Read the shell's sidebar layout state, when the anchor resolves. */
    layoutFrame(): LayoutFrameState | undefined;
    /**
     * Read a client-side cordis service by name (e.g. `slots`, `sessions`).
     * Proxied from `window.__dshLoader__.services` when available.
     */
    services?: {
        get(name: string): unknown;
    };
}
/**
 * Build the UI facade and seed it with the dsh 1.x anchor table.
 *
 * @param options - forwarded to {@link createUiAPI} (observe root, warn sink).
 */
export declare function createUi(options?: CreateUiOptions & {
    config?: ConfigDialogsAPI;
    configClient?: ConfigClient;
}): DshLoaderUi;
