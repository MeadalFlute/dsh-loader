import * as React from 'react';
import { type ConfigField, type ConfigValue, type ConfigValues } from '../config.js';
export declare function at(value: ConfigValues, path: string[]): ConfigValue | undefined;
export declare function setAt(value: ConfigValues, path: string[], next: ConfigValue): ConfigValues;
export declare function Fields({ fields, draft, path, change, errors, prefix, options, dialog, panel, disabled }: {
    fields: ConfigField[];
    draft: ConfigValues;
    path?: string[];
    change(path: string[], value: ConfigValue): void;
    errors: Record<string, string>;
    prefix: string;
    options?: (field: ConfigField) => {
        label: string;
        value: string | number;
    }[];
    dialog?: (field: ConfigField, path: string[], id: string) => React.ReactNode;
    panel?: (id: string) => React.ReactNode;
    disabled?: boolean;
}): React.ReactElement;
