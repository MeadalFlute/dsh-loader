/** Node's `setTimeout` ceiling (2^31 - 1), used when dsh-timeout is unavailable. */
export declare const NODE_MAX_TIMER_DELAY_MS = 2147483647;
/** The raw modules this facade forwards to, as resolved at boot. */
export interface DshSymbolModules {
    tools?: {
        defineTool?: unknown;
        ToolArgsError?: unknown;
        projectToolSchema?: unknown;
        ToolContextUnavailableError?: unknown;
    };
    typert?: {
        TypertRemoteService?: unknown;
        Remote?: unknown;
    };
    toolPipeline?: {
        ToolExecutionPipeline?: unknown;
        executeToolBatch?: unknown;
    };
    timeout?: {
        deadline?: unknown;
        MAX_TIMER_DELAY_MS?: number;
    };
    credentials?: {
        credentialRef?: unknown;
    };
    subagent?: {
        delegationDepthOf?: unknown;
    };
    compaction?: {
        BasicCompactionEngine?: unknown;
    };
    llm?: {
        BlockAssembler?: unknown;
    };
    agentInstructions?: {
        renderAgentInstructions?: unknown;
        renderWorkspaceContext?: unknown;
    };
    subprocess?: {
        SubprocessExecutableNotFoundError?: unknown;
    };
}
/**
 * Module-level dsh symbols, grouped by owning package.
 *
 * Types are deliberately loose (`any`-shaped call signatures): pinning dsh's
 * internal shapes here would defeat the shim's purpose, exactly as
 * `src/types.ts` explains for the service surfaces.
 */
/** 宿主远程调用绑定的上下文。 */
export interface RemoteServiceContext {
    readonly invocation?: {
        readonly signal: AbortSignal;
    } | undefined;
}
export interface DshSymbolsAPI {
    typert: {
        /** 使用当前宿主的远程服务基类，方法执行时可通过 ctx 读取调用上下文。 */
        readonly TypertRemoteService: new (ctx: object, key: string) => {
            readonly ctx: RemoteServiceContext;
        };
        /** 使用宿主的标记机制公开指定的直接调用方法。 */
        exposeDirectMethods(service: object, methods: readonly string[]): void;
    };
    agentInstructions: {
        /** 使用宿主规则文件渲染器，保留来源路径、优先级说明与字节预算。 */
        renderAgentInstructions(files: {
            absolutePath: string;
            displayPath: string;
            content: string;
        }[], options: {
            maxBytes: number;
        }): {
            text: string;
        };
    };
    tools: {
        /** `defineTool(definition)` — build a tool definition dsh's registry accepts. */
        defineTool<T>(definition: T): T;
        /** `ToolArgsError` — the error class dsh expects for invalid tool arguments. */
        readonly ToolArgsError: new (messages: string[]) => Error;
        /** 使用宿主的 schema 投影，保持参数声明规则一致。 */
        projectToolSchema<T = unknown>(definition: unknown, strict?: boolean): T;
        readonly ToolContextUnavailableError: new (message: string) => Error;
        /** 复用宿主的参数校验、权限、审批和工具结果记录。 */
        readonly ToolExecutionPipeline: new (...args: any[]) => any;
        executeToolBatch<T = unknown>(...args: any[]): Promise<T>;
    };
    timeout: {
        /** `deadline(...)` — dsh's cancellation-aware deadline helper. */
        deadline<T>(...args: any[]): T;
        /** dsh's timer ceiling; falls back to Node's own 2^31-1 when unavailable. */
        readonly MAX_TIMER_DELAY_MS: number;
    };
    credentials: {
        /** `credentialRef(ref)` — brand a raw reference for `credentials.resolve`. */
        credentialRef(ref: unknown): unknown;
    };
    subagent: {
        /** `delegationDepthOf(agent)` — how deep a delegated agent sits. */
        delegationDepthOf(agent: unknown): number;
    };
    compaction: {
        /**
         * `BasicCompactionEngine` — the base class a plugin subclasses to override
         * `summarize`. Throws when unavailable, because a subclass declaration has
         * no meaningful fallback.
         */
        readonly BasicCompactionEngine: new (...args: any[]) => any;
    };
    llm: {
        /** `BlockAssembler` — dsh's streaming content-block assembler. */
        readonly BlockAssembler: new (...args: any[]) => any;
    };
    subprocess: {
        /**
         * Build an error shaped like `SubprocessExecutableNotFoundError`.
         *
         * A plugin needs it to tell "this candidate does not exist" apart from "the
         * provider itself failed": the two take different paths, and neither should
         * require importing `@deepseek-ai/dsh-subprocess`. When the module is
         * missing the fallback keeps the same `name`/`code` fields, so callers
         * branching on those still work.
         */
        notFoundError(message: string): Error;
    };
}
/** Build the `ctx.dshLoader.dsh` facade over boot-resolved modules. */
export declare function createDshSymbolsAPI(opts: {
    modules?: DshSymbolModules;
}): DshSymbolsAPI;
