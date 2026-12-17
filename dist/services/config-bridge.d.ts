import type { IncomingMessage, ServerResponse } from 'node:http';
import type { WebAPI } from '../types.js';
import type { ConfigStore } from './config.js';
export declare function installConfigBridge(web: Pick<WebAPI, 'register'>, store: ConfigStore, authorize?: (request: IncomingMessage, response: ServerResponse) => boolean): () => void;
