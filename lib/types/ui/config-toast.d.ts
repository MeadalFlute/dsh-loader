import * as React from 'react';
/** 稳定完成回调，避免旧版宿主在配置页重渲染时重置 Toast 的展示时间。 */
export declare function ConfigToast({ text, success, onDone }: {
    text: string;
    success: boolean;
    onDone(): void;
}): React.ReactElement;
