/**
 * LLM stable API (`ctx.dshLoader.llm`).
 *
 * Message CONSTRUCTION helpers are module-level exports of
 * `@deepseek-ai/dsh-llm`, not methods on a cordis service, so
 * `services.get('llm')` cannot reach them — a plugin that needs
 * `createUserMessage` would otherwise have to import `@deepseek-ai/*`
 * directly and lose its decoupling.
 *
 * Inference itself stays on the service: `services.get('llm').stream(...)`.
 * This facade deliberately covers only the module-level helpers.
 *
 * @module @dsh-plugin/dsh-loader/services/llm
 */
import { LOG_PREFIX } from '../../version.js';
import { registerResponsesToolAdditions } from '../../responses-stream.js';
/** Build the `ctx.dshLoader.llm` facade. */
export function createLlmAPI(opts) {
    const { module } = opts;
    return {
        responsesToolAdditionsPreferTopLevel: true,
        registerResponsesToolAdditions(owner, project, options) {
            if (!opts.patch) {
                throw new Error(`${LOG_PREFIX}: Responses 声明需要 loader.patch`);
            }
            return registerResponsesToolAdditions(opts.patch, owner, project, options);
        },
        createUserMessage(input) {
            const make = module?.createUserMessage;
            if (typeof make !== 'function') {
                throw new Error(`${LOG_PREFIX}:llm.createUserMessage — @deepseek-ai/dsh-llm is unavailable; cannot construct a message`);
            }
            return make(input);
        },
        deepFreeze(value) {
            const freeze = module?.deepFreeze;
            if (typeof freeze === 'function') {
                return freeze(value);
            }
            return Object.freeze(value);
        },
    };
}
//# sourceMappingURL=llm.js.map