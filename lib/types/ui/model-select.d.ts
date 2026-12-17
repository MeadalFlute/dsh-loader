import * as React from 'react';
import type { ConfigModelValue } from '../config.js';
import type { ConfigModelSource } from './config-model-source.js';
export declare const ConfigModelsContext: React.Context<ConfigModelSource | undefined>;
/** 模型选择器的受控值与目录读取入口；选择结果交由所在表单保存。 */
export interface ModelSelectProps {
    value: ConfigModelValue | null;
    onChange(value: ConfigModelValue | null): void;
    loadModels?: ConfigModelSource;
    required?: boolean;
    disabled?: boolean;
    id?: string;
    label?: string;
    invalid?: boolean;
    describedBy?: string;
}
/** 按提供商搜索模型，并在同一弹层中编辑该模型实际支持的推理等级。 */
export declare function ModelSelect({ value, onChange, loadModels, required, disabled, id, label, invalid, describedBy }: ModelSelectProps): React.ReactElement;
