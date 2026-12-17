import * as React from 'react';
import { type ConfigView } from '../config.js';
import type { ConfigClient } from '../config-client.js';
import type { BootDescriptor } from '../bootstrap.js';
import type { ConfigDialogsAPI } from './config-dialogs.js';
import type { ConfigModelSource } from './config-model-source.js';
interface ConfigSaveAction {
    dirty: boolean;
    save(): Promise<boolean>;
}
type ConfigSaveRegistration = (id: string, current: () => ConfigSaveAction) => () => void;
export declare const CONFIG_CSS = "\n.dshl-config{color:var(--color-text-primary,inherit);font:inherit;width:100%;box-sizing:border-box}\n.dshl-config-card{border:1px solid var(--color-border,#8886);border-radius:12px;margin:12px 0;padding:12px;min-width:0}\n.dshl-config-card summary{cursor:pointer;font-weight:600}.dshl-config-card summary:focus-visible{outline:2px solid Highlight}\n.dshl-config-form{--config-label-width:0px;margin-top:16px;min-width:0}\n.dshl-config-fields{border:0;margin:0;padding:0;min-width:0}\n.dshl-config-item{display:grid;grid-template-columns:var(--config-label-width) minmax(0,1fr);gap:12px;align-items:start;margin:12px 0}\n.dshl-config-label{padding-top:6px;white-space:nowrap}.dshl-config-label span{display:inline-block}\n.dshl-config-control{min-width:0}.dshl-config-control input:not([type=checkbox]),.dshl-config-control select,.dshl-config-control textarea{width:100%;box-sizing:border-box;font:inherit;color:inherit;background:transparent;border:1px solid var(--color-border,#8888);border-radius:6px;padding:6px}\n.dshl-config-control option{color:CanvasText;background:Canvas}.dshl-config-control textarea{min-height:80px;max-width:100%;resize:vertical}\n.dshl-config-group{border:1px solid var(--color-border,#8888);border-radius:10px;min-width:0;margin:16px 0;padding:0 12px}\n.dshl-config-group legend{padding:0 8px;margin-left:4px;font-weight:500;max-width:100%;overflow-wrap:anywhere}\n.dshl-config-group-body{display:grid;grid-template-rows:1fr}\n.dshl-config-group-clip{min-height:0;overflow:hidden}.dshl-config-group-content{padding-bottom:8px}\n.dshl-config-group[data-collapsible]{--config-group-height-duration:220ms;--config-group-border-duration:120ms;transition:border-color var(--config-group-border-duration) ease}\n.dshl-config-group[data-collapsible]>.dshl-config-group-body{transition:grid-template-rows var(--config-group-height-duration) ease var(--config-group-border-duration)}\n.dshl-config-group[data-expanded=false]{border-color:transparent;transition-delay:var(--config-group-height-duration)}\n.dshl-config-group[data-expanded=false]>.dshl-config-group-body{grid-template-rows:0fr;transition-delay:0s}\n.dshl-config .dshl-config-group-toggle{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:3px;padding:0;font-weight:inherit;text-align:start}\n.dshl-config-group-toggle:focus-visible{outline:2px solid Highlight;outline-offset:3px}\n.dshl-config-group-triangle{width:12px;height:12px;flex:none;transition:transform 180ms ease}\n.dshl-config-group[data-expanded=true]>legend .dshl-config-group-triangle{transform:rotate(90deg)}\n@media(prefers-reduced-motion:reduce){.dshl-config-group[data-collapsible],.dshl-config-group[data-collapsible]>.dshl-config-group-body,.dshl-config-group-triangle{transition:none}}\n.dshl-config-help{font-size:12px;opacity:.7;margin-top:4px}.dshl-config-error{color:var(--color-danger,#d33);font-size:13px;overflow-wrap:anywhere}\n.dshl-config-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.dshl-config button:not([class*=\"arco-\"]){font:inherit;color:inherit;background:transparent;border:1px solid var(--color-border,#8888);border-radius:6px;padding:6px 12px;cursor:pointer}.dshl-config button:not([class*=\"arco-\"]):disabled{opacity:.5;cursor:default}\n.dshl-config-card[data-layout=plugins] .dshl-config-save{position:sticky;top:var(--plugin-header-scroll-padding,0px);z-index:2;margin-top:0;margin-bottom:12px;padding:8px 0;border-bottom:1px solid var(--dsw-alias-border-l2,#8886);background:var(--dsw-alias-bg-base,Canvas);align-items:center}\n.dshl-config-card[data-layout=plugins] .dshl-config-save>button[type=submit]{background:var(--dsw-alias-button-primary-fill,Highlight);color:var(--dsw-alias-label-primary-foreground,HighlightText);border-color:transparent}\n.dshl-config-save-feedback{flex-basis:100%;font-size:12px}.dshl-config-save-feedback:empty{display:none}.dshl-config-save-feedback p{margin:0}\n.dshl-config-item-array>.dshl-config-control{grid-column:1 / -1}\n.dshl-config-array{min-width:0}.dshl-config-array>section{border-left:2px solid #8885;padding-left:8px;margin:8px 0}\n.dshl-config-panel{border-top:1px solid var(--color-border,#8886);margin-top:24px;padding-top:8px;min-width:0}\n.dshl-config-panel h3{font-size:1em}.dshl-config-result,.dshl-config-json{margin-top:12px;overflow-wrap:anywhere;min-width:0}\n.dshl-config-result pre,.dshl-config-json pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:420px;overflow:auto;font-size:.9em}\n.dshl-config-result img{max-width:100%}.dshl-config-json{border:1px solid var(--color-border,#8886);border-radius:8px;padding:8px}\n@media(max-width:480px){.dshl-config-card{padding:8px}.dshl-config-item{gap:8px}.dshl-config-group{padding-left:8px;padding-right:8px}.dshl-config-control input,.dshl-config-control select{min-width:0}}\n";
export declare function ConfigCard({ view, client, dialogs, layout, registerSave, onSaved }: {
    view: ConfigView;
    client: ConfigClient;
    dialogs?: ConfigDialogsAPI;
    layout?: BootDescriptor['capabilities']['configUI'];
    registerSave?: ConfigSaveRegistration;
    onSaved?(): void;
}): React.ReactElement;
export declare function ConfigPage({ client, ids, groupKey, dialogs, loadModels, layout }: {
    client: ConfigClient;
    ids?: string[];
    groupKey?: string;
    dialogs?: ConfigDialogsAPI;
    loadModels?: ConfigModelSource;
    layout?: BootDescriptor['capabilities']['configUI'];
}): React.ReactElement;
/** 由 loader 统一注册配置插槽，入口与页面订阅同一份配置快照。 */
export declare function installConfigUI(ctx: any, client: ConfigClient, boot: BootDescriptor, dialogs?: ConfigDialogsAPI, loadModels?: ConfigModelSource): () => void;
export {};
