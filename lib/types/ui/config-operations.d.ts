import * as React from 'react';
import type { ConfigPanel, ConfigValues } from '../config.js';
import type { ConfigClient } from '../config-client.js';
/** No config writes or config watcher notifications occur in this component. */
export declare function OperationPanel({ pluginId, panel, client, saved, available }: {
    pluginId: string;
    panel: ConfigPanel;
    client: ConfigClient;
    saved: ConfigValues;
    available?: string[];
}): React.ReactElement;
