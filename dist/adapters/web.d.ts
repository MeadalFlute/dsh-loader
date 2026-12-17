import type { CordisContext } from '../types.js';
import { type ResourceScope } from '../lifecycle.js';
/** Native supported hosts have exact/prefix routes, not method-scoped routes. */
export declare function createAdaptedWebAPI(ctx: CordisContext, resources?: ResourceScope): import("../types.js").WebAPI;
