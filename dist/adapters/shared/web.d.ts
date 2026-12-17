import type { CordisContext, WebAPI } from '../../types.js';
export declare class DshLoaderWebError extends Error {
    constructor(message: string);
}
/**
 * Build the `ctx.dshLoader.web` stable API.
 */
export declare function createWebAPI(opts: {
    ctx: CordisContext;
}): WebAPI;
