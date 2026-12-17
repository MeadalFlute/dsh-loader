/**
 * Module-level dsh symbols (`ctx.dshLoader.dsh`).
 *
 * Some things a plugin needs are MODULE-level exports of `@deepseek-ai/*`
 * packages rather than methods on a cordis service, so `services.get(...)`
 * cannot reach them: `defineTool`, `ToolArgsError`, `deadline`,
 * `credentialRef`, `delegationDepthOf`, and the `BasicCompactionEngine` base
 * class a plugin subclasses.
 *
 * WHY A FACADE AND NOT THE STABLE SUBPATHS: the `@dsh-plugin/dsh-loader/tools`
 * style subpaths are `export * from '@deepseek-ai/...'`, which requires that
 * package to be resolvable FROM dshloader's own location — true for a client
 * bundle (the browser module table resolves it) but not reliably true on the
 * host, where dshloader sits in the profile and dsh is installed globally. A
 * failed ESM static import is a hard boot failure; a facade degrades per symbol
 * and says why. See docs/facades.md §0.
 *
 * Resolution happens once at boot (see `preloadRegistryModules`), so every
 * accessor here is synchronous.
 *
 * @module @dsh-plugin/dsh-loader/services/dsh-symbols
 */
import { LOG_PREFIX } from '../../version.js';
/** Node's `setTimeout` ceiling (2^31 - 1), used when dsh-timeout is unavailable. */
export const NODE_MAX_TIMER_DELAY_MS = 2147483647;
/** Build a loud accessor for one required symbol. */
function required(value, pkg, symbol) {
    if (value === undefined || value === null) {
        throw new Error(`${LOG_PREFIX}:dsh.${symbol} — ${pkg} is unavailable in this runtime; ` +
            'the calling plugin cannot proceed without it');
    }
    return value;
}
/** Build the `ctx.dshLoader.dsh` facade over boot-resolved modules. */
export function createDshSymbolsAPI(opts) {
    const m = opts.modules ?? {};
    return {
        typert: {
            get TypertRemoteService() {
                return required(m.typert?.TypertRemoteService, '@deepseek-ai/dsh-typert-protocol', 'typert.TypertRemoteService');
            },
            exposeDirectMethods(service, methods) {
                const mark = required(m.typert?.Remote, '@deepseek-ai/dsh-typert-protocol', 'typert.Remote');
                const prototype = Object.getPrototypeOf(service);
                for (const name of methods) {
                    const method = Object.getOwnPropertyDescriptor(prototype, name)?.value;
                    if (typeof method !== 'function') {
                        throw new TypeError(`${LOG_PREFIX}: Typert 远程方法不存在：${name}`);
                    }
                    mark(method, {
                        kind: 'method', name, private: false, static: false,
                        addInitializer(initializer) { initializer.call(service); },
                    });
                }
            },
        },
        agentInstructions: {
            renderAgentInstructions(files, options) {
                const render = required(m.agentInstructions?.renderAgentInstructions ?? m.agentInstructions?.renderWorkspaceContext, '@deepseek-ai/dsh-agent-instructions', 'agentInstructions.renderAgentInstructions');
                return render(files, options);
            },
        },
        tools: {
            projectToolSchema(definition, strict) {
                return required(m.tools?.projectToolSchema, '@deepseek-ai/dsh-tools', 'tools.projectToolSchema')(definition, strict);
            },
            get ToolContextUnavailableError() {
                return required(m.tools?.ToolContextUnavailableError, '@deepseek-ai/dsh-tools', 'tools.ToolContextUnavailableError');
            },
            get ToolExecutionPipeline() {
                return required(m.toolPipeline?.ToolExecutionPipeline, '@deepseek-ai/dsh-tools/pipeline', 'tools.ToolExecutionPipeline');
            },
            executeToolBatch(...args) {
                return required(m.toolPipeline?.executeToolBatch, '@deepseek-ai/dsh-tools/pipeline', 'tools.executeToolBatch')(...args);
            },
            defineTool(definition) {
                const fn = required(m.tools?.defineTool, '@deepseek-ai/dsh-tools', 'tools.defineTool');
                return fn(definition);
            },
            get ToolArgsError() {
                return required(m.tools?.ToolArgsError, '@deepseek-ai/dsh-tools', 'tools.ToolArgsError');
            },
        },
        timeout: {
            deadline(...args) {
                const fn = required(m.timeout?.deadline, '@deepseek-ai/dsh-timeout', 'timeout.deadline');
                return fn(...args);
            },
            // A platform constant (Node's setTimeout ceiling), not a dsh-versioned
            // value, so falling back to the literal is safe rather than a guess.
            get MAX_TIMER_DELAY_MS() {
                return m.timeout?.MAX_TIMER_DELAY_MS ?? NODE_MAX_TIMER_DELAY_MS;
            },
        },
        credentials: {
            credentialRef(ref) {
                const fn = required(m.credentials?.credentialRef, '@deepseek-ai/dsh-credentials', 'credentials.credentialRef');
                return fn(ref);
            },
        },
        subagent: {
            delegationDepthOf(agent) {
                const fn = required(m.subagent?.delegationDepthOf, '@deepseek-ai/dsh-subagent', 'subagent.delegationDepthOf');
                return fn(agent);
            },
        },
        compaction: {
            get BasicCompactionEngine() {
                return required(m.compaction?.BasicCompactionEngine, '@deepseek-ai/dsh-compaction-basic', 'compaction.BasicCompactionEngine');
            },
        },
        llm: {
            get BlockAssembler() {
                return required(m.llm?.BlockAssembler, '@deepseek-ai/dsh-llm', 'llm.BlockAssembler');
            },
        },
        subprocess: {
            notFoundError(message) {
                const Ctor = m.subprocess?.SubprocessExecutableNotFoundError;
                if (typeof Ctor === 'function')
                    return new Ctor(message);
                // Callers branch on name/code rather than instanceof, so the fallback
                // has to carry both fields even without the upstream class.
                const error = new Error(message);
                error.name = 'SubprocessExecutableNotFoundError';
                error.code = 'SUBPROCESS_EXECUTABLE_NOT_FOUND';
                return error;
            },
        },
    };
}
//# sourceMappingURL=dsh-symbols.js.map