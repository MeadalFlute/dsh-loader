/**
 * The dshloader REGISTRY facade (`ctx.dshLoader.registry`).
 *
 * dsh exposes no public API for three things plugins legitimately need, so
 * today they reach into internals directly:
 *
 *   - replacing / augmenting an ALREADY REGISTERED tool definition
 *     (`ctx.tools.layers.global.tools` — TS-private `ToolRuntime.layers` /
 *     `ScopedLayers.global` / `ToolLayer.tools`),
 *   - advertising a new sandbox escalation mode
 *     (`push` onto the readonly `ESCALATION_TARGETS` export),
 *   - registering a permission preset
 *     (writing straight into the `permissionPresets` live table).
 *
 * Absorbing them here means the private shapes are named in ONE place: when dsh
 * moves them, only this file and the adapter change. Every accessor degrades to
 * a documented no-op / empty result instead of throwing, so a layout change
 * costs the feature, never the boot.
 *
 * The optional dsh modules (`dsh-sandbox`, `dsh-permission-presets`) are loaded
 * through {@link preloadRegistryModules} during the adapter's `apply()`, which
 * keeps every facade method synchronous for callers.
 *
 * @module @dsh-plugin/dsh-loader/registry-facade
 */
import { LOG_PREFIX } from '../../version.js';
/**
 * Load the optional dsh modules the facades proxy.
 *
 * The specifiers are held in variables so TypeScript does not try to resolve
 * them at build time: dshloader declares no `@deepseek-ai/*` dependency, and
 * these packages only exist in the dsh runtime that loads the profile.
 *
 * @returns whatever resolved; a missing module simply stays `undefined`.
 */
export { preloadRegistryModules } from '../modules.js';
/** Marker recording which patch ids already ran against one tool definition. */
const PATCHED_BY = Symbol.for('dshloader.registry.tools.patchedBy.v1');
/** The set of patch ids already applied to a definition (created on demand). */
function patchedBy(def) {
    const holder = def;
    let marks = holder[PATCHED_BY];
    if (marks === undefined) {
        marks = new Set();
        try {
            Object.defineProperty(def, PATCHED_BY, {
                value: marks,
                enumerable: false,
                configurable: true,
                writable: false,
            });
        }
        catch {
            // Frozen definition: fall back to "always patch", which the caller's own
            // guard must then make idempotent. Better than refusing to patch at all.
            return new Set();
        }
    }
    return marks;
}
/**
 * Build the `ctx.dshLoader.registry` facade.
 *
 * @param opts.ctx - the cordis context (services are read lazily, never cached,
 *   so a service arriving later is still picked up).
 * @param opts.modules - optional dsh modules from {@link preloadRegistryModules}.
 */
export function createRegistryAPI(opts) {
    const { ctx, modules = {} } = opts;
    /** The private tool table, or undefined when the layout moved. */
    const toolTable = () => {
        const tools = ctx.get('tools');
        return tools?.layers?.global?.tools;
    };
    const tools = {
        list() {
            const table = toolTable();
            return table === undefined ? [] : [...table.values()];
        },
        get(name) {
            return toolTable()?.get(name);
        },
        patchAll(patcher, options) {
            const id = options.id;
            if (typeof id !== 'string' || id.length === 0) {
                throw new TypeError('dshloader.registry.tools.patchAll: options.id is required');
            }
            let warned = false;
            const run = () => {
                const table = toolTable();
                if (table === undefined) {
                    if (!warned) {
                        warned = true;
                        ctx.logger?.warn?.(`${LOG_PREFIX}:registry.tools.patchAll("${id}") — the tool registry layout is unreachable; skipping (feature lost, boot intact)`);
                    }
                    return;
                }
                for (const def of table.values()) {
                    if (def === null || typeof def !== 'object')
                        continue;
                    const marks = patchedBy(def);
                    if (marks.has(id))
                        continue;
                    try {
                        patcher(def);
                        marks.add(id);
                    }
                    catch (error) {
                        ctx.logger?.warn?.(`${LOG_PREFIX}:registry.tools.patchAll("${id}") failed on "${String(def.name)}": ${error instanceof Error ? error.message : String(error)}`);
                    }
                }
            };
            run();
            // Replay so tools registered after this plugin are patched too.
            const off = ctx.on?.('tools/change', () => run(), { prepend: true });
            return () => {
                if (typeof off === 'function')
                    off();
            };
        },
    };
    const sandbox = {
        escalationTargets() {
            return modules.sandbox?.ESCALATION_TARGETS ?? [];
        },
        addEscalationTarget(mode) {
            const targets = modules.sandbox?.ESCALATION_TARGETS;
            if (targets === undefined) {
                ctx.logger?.warn?.(`${LOG_PREFIX}:registry.sandbox.addEscalationTarget("${mode}") — @deepseek-ai/dsh-sandbox is unavailable; skipping`);
                return () => { };
            }
            // ESCALATION_TARGETS ships readonly; appending at runtime is exactly what
            // the escalation tools read when they build their parameter enum.
            const list = targets;
            if (list.includes(mode))
                return () => { };
            list.push(mode);
            return () => {
                const at = list.indexOf(mode);
                if (at >= 0)
                    list.splice(at, 1);
            };
        },
    };
    const permissionPresets = {
        table() {
            const service = ctx.get('permissionPresets');
            return service?.presets;
        },
        define(key, preset) {
            const table = this.table();
            if (table === undefined) {
                ctx.logger?.warn?.(`${LOG_PREFIX}:registry.permissionPresets.define("${key}") — the permissionPresets service is absent; skipping`);
                return () => { };
            }
            if (Object.hasOwn(table, key))
                return () => { };
            table[key] = preset;
            return () => {
                if (table[key] === preset)
                    delete table[key];
            };
        },
        effective(events) {
            const fold = modules.permissionPresets?.effectivePermissionPreset;
            if (typeof fold !== 'function')
                return undefined;
            try {
                return fold(events);
            }
            catch {
                return undefined;
            }
        },
    };
    return { tools, sandbox, permissionPresets };
}
//# sourceMappingURL=registry.js.map