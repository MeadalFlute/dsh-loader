import type { CordisContext } from '../types.js';
import { type SessionsAPI, type SessionsOptions } from '../sessions.js';
/** 只使用公开服务方法和构造函数原型；所有上游差异集中于本模块。 */
export declare function createSessionHost(ctx: CordisContext, options: SessionsOptions): SessionsAPI;
