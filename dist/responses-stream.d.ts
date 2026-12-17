import type { CordisContext } from './types.js';
import type { PatchAPI } from './patch.js';
import { type ResponsesToolProjectionOptions, type ResponsesToolProjector } from './responses-tools.js';
/** 用公开 llm/stream 事件包住迭代器的全部异步操作，不访问适配器私有字段。 */
export declare function registerResponsesToolAdditions(patch: PatchAPI, owner: CordisContext, project: ResponsesToolProjector, options?: ResponsesToolProjectionOptions): () => void;
