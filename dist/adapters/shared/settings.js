// Settings stable API (design.md §3.3.1 / §4.1 / §4.2).
//
// Two concerns are deliberately separated:
//   1. naming/shape differences — handled by proxying to ctx.get('settings').
//   2. access scope (security)  — `exposeAllNamespaces` controls whether
//      `describe` returns only the official browser whitelist namespaces
//      (default, matches official behavior) or every registered namespace.
//
// Host-side writes always proxy through to the real settings service: host
// plugin code is already trusted (it runs in the dsh Node process and could
// call ctx.get('settings').update directly). The whitelist is a browser-side
// default-deny boundary owned by dsh-host-apiproxy; the browser path is
// covered separately by the client fetch interceptor (src/client.ts).
import { LOG_PREFIX } from '../../version.js';
import { ownedScope } from '../../lifecycle.js';
/**
 * Official browser-writable settings namespaces (dsh-host-apiproxy
 * WEB_SETTINGS_NAMESPACES), as documented in dsh-upstream-fixes/README.md.
 * Product namespaces and dynamic model-provider namespaces are not enumerable
 * without dsh internals; callers may extend this set via `extraWhitelist`.
 */
export const DEFAULT_WEB_SETTINGS_NAMESPACES = new Set([
    'agent-loop',
    'shell',
    'locale',
    'permission',
    'ui-conversation',
    'ui-theme',
    'web-search-deepseek',
]);
/**
 * Shape a raw settings descriptor into the official NamespaceView wire shape
 * (mirrors dsh-upstream-fixes/lib/index.js `namespaceView`).
 */
export function toNamespaceView(descriptor) {
    const view = {
        ns: String(descriptor.ns),
        schema: descriptor.schema,
        value: descriptor.value,
        ...(descriptor.base === undefined ? {} : { base: descriptor.base }),
        ...(descriptor.user === undefined ? {} : { user: descriptor.user }),
        applies: descriptor.applies,
        secrets: (descriptor.secrets ?? []).map((s) => ({ path: [...s.path], set: s.set })),
        revision: descriptor.revision,
    };
    return view;
}
/**
 * Map a thrown settings error into a SettingsResult, preserving the official
 * `settings-conflict` / `settings-rejected` classification.
 */
export function settingsErrorToResult(error, ns, method) {
    const isObject = error !== null && typeof error === 'object';
    const isConflict = isObject && ('expected' in error || 'actual' in error);
    if (isConflict) {
        const err = error;
        return {
            ok: false,
            code: 'settings-conflict',
            message: err.message ?? String(error),
            details: {
                ns,
                ...(err.expected === undefined ? {} : { expected: err.expected }),
                ...(err.actual === undefined ? {} : { actual: err.actual }),
            },
        };
    }
    return {
        ok: false,
        code: 'settings-rejected',
        message: error instanceof Error ? error.message : String(error),
        details: { ns, method },
    };
}
// cordis FiberState numeric values (vendor/cordis/src/fiber.ts const enum:
// PENDING=0 … DISPOSED=4, UNLOADING=5). dsh-settings@≤0.1.2-alpha.1 defined
// the same two constants locally; cordis does not re-export the enum.
const FIBER_DISPOSED = 4;
const FIBER_UNLOADING = 5;
/** True while the fiber owning `ctx` is unloading or already disposed. */
function isFiberUnloading(ctx) {
    const state = ctx?.fiber?.state;
    return state === FIBER_UNLOADING || state === FIBER_DISPOSED;
}
/**
 * Faithful port of dsh-settings@≤0.1.2-alpha.1 `installSettingsSection`, for
 * dsh ≥ 0.1.2-alpha.2 which dropped the module export while keeping the
 * settings service `register()` contract identical
 * (`register(ns, schema, { base, validate })` → scope `{ get, watch }`).
 *
 * Semantics preserved verbatim from the upstream implementation:
 *   1. wait for the settings service via `ctx.inject` (never throws when the
 *      service is missing — the consumer simply keeps its composition entry);
 *   2. register `ns` with the composition `entry` as the `base` layer;
 *   3. point the hooks' source thunk at the resolved scope;
 *   4. on fiber teardown, restore the source to the plain entry and fire
 *      `onChange` (skipped when the fiber is already unloading);
 *   5. fire `onChange` on install and on every scope change.
 *
 * @returns `false` only when the consumer context cannot inject (not a cordis
 *   context) — the caller then keeps using its composition entry, exactly as
 *   with the old module-missing path.
 */
function installSettingsSectionFallback(consumerCtx, ns, schema, entry, hooks) {
    if (typeof consumerCtx?.inject !== 'function')
        return false;
    consumerCtx.inject(['settings'], (sctx) => {
        const scope = sctx.settings.register(ns, schema, {
            base: entry,
            ...(hooks.validate === undefined ? {} : { validate: hooks.validate }),
        });
        hooks.setSource(() => scope.get());
        sctx.effect(() => () => {
            if (isFiberUnloading(consumerCtx))
                return;
            hooks.setSource(() => entry);
            hooks.onChange();
        });
        hooks.onChange();
        scope.watch(() => {
            if (isFiberUnloading(consumerCtx))
                return;
            hooks.onChange();
        });
    });
    return true;
}
/**
 * Build the `ctx.dshLoader.settings` stable API.
 */
export function createSettingsAPI(opts) {
    const { ctx, exposeAllNamespaces, whitelist, module } = opts;
    const resources = opts.resources ?? ownedScope(ctx);
    const allowed = whitelist ?? DEFAULT_WEB_SETTINGS_NAMESPACES;
    function getSettings() {
        return ctx.get('settings');
    }
    const pendingRegistrations = [];
    resources.add(() => { pendingRegistrations.length = 0; });
    let flushArmed = false;
    function defaultValueOf(schema) {
        // schemastery schemas are callable: invoking with undefined resolves the
        // declared default. Unknown schema kinds degrade to an empty object; the
        // real resolved value lands at flush.
        try {
            if (typeof schema === 'function')
                return schema(undefined);
        }
        catch {
            /* fall through to the empty-object fallback */
        }
        return {};
    }
    function flushRegistrations() {
        if (resources.disposed)
            return;
        const settings = getSettings();
        if (settings === undefined || typeof settings.register !== 'function')
            return;
        const queue = pendingRegistrations.splice(0);
        for (const pending of queue) {
            try {
                const scope = settings.register(pending.ns, pending.schema, pending.options);
                pending.scope = scope;
                for (const watcher of pending.watchers.splice(0)) {
                    if (watcher.active)
                        watcher.off = scope?.watch(watcher.callback);
                }
                console.info(`${LOG_PREFIX}:settings.register flushed deferred registration: ${pending.ns}`);
            }
            catch (error) {
                // Keep it queued; the next flush trigger retries.
                pendingRegistrations.push(pending);
                console.warn(`${LOG_PREFIX}:settings.register deferred flush failed for ${pending.ns}: ${error instanceof Error ? error.message : String(error)}`);
            }
        }
        flushArmed = false;
    }
    function armFlush() {
        if (flushArmed)
            return;
        flushArmed = true;
        const inject = ctx.inject;
        if (typeof inject === 'function') {
            inject.call(ctx, ['settings'], () => flushRegistrations());
        }
    }
    function filterNamespaces(views) {
        if (exposeAllNamespaces)
            return views;
        return views.filter((v) => allowed.has(String(v.ns)));
    }
    const api = {
        exposeAllNamespaces: Boolean(exposeAllNamespaces),
        /**
         * Register a settings namespace. Proxies to the real settings service's
         * `register(ns, schema, options)` and returns the owner scope
         * ({ get, watch }) — the same shape the official service returns.
         *
         * Unlike describe/update/replace/mutate, register is NOT filtered by the
         * whitelist: host plugin code is trusted and registering a namespace is
         * a composition-time act, not a browser-facing read/write.
         */
        register(ns, schema, options) {
            if (resources.disposed)
                throw new Error('dshloader: settings scope disposed');
            flushRegistrations();
            const settings = getSettings();
            if (settings === undefined || typeof settings.register !== 'function') {
                const pending = {
                    ns: String(ns),
                    schema,
                    options,
                    watchers: [],
                    fallback: defaultValueOf(schema),
                };
                pendingRegistrations.push(pending);
                armFlush();
                console.info(`${LOG_PREFIX}:settings.register deferred until the settings service mounts: ${pending.ns}`);
                return {
                    get: () => (pending.scope !== undefined ? pending.scope.get() : pending.fallback),
                    watch: (callback) => {
                        if (resources.disposed)
                            return () => { };
                        if (pending.scope !== undefined)
                            return resources.add(pending.scope.watch(callback));
                        const watcher = { callback, active: true, off: undefined };
                        pending.watchers.push(watcher);
                        return resources.add(() => {
                            watcher.active = false;
                            watcher.off?.();
                            watcher.off = undefined;
                            const index = pending.watchers.indexOf(watcher);
                            if (index >= 0)
                                pending.watchers.splice(index, 1);
                        });
                    },
                };
            }
            return settings.register(ns, schema, options);
        },
        describe(options = {}) {
            flushRegistrations();
            const settings = getSettings();
            if (settings === undefined || typeof settings.describe !== 'function') {
                return [];
            }
            const redactSecrets = options.redactSecrets !== false;
            const descriptors = settings.describe({ redactSecrets });
            const views = (descriptors ?? []).map(toNamespaceView);
            return filterNamespaces(views);
        },
        async _write(method, ns, section, expectedRevision) {
            flushRegistrations();
            const settings = getSettings();
            if (settings === undefined) {
                return {
                    ok: false,
                    code: 'internal',
                    message: `${LOG_PREFIX}:settings.${method} settings service unavailable`,
                    details: { ns },
                };
            }
            try {
                if (method === 'update')
                    await settings.update(ns, section, expectedRevision);
                else if (method === 'replace')
                    await settings.replace(ns, section, expectedRevision);
                else
                    await settings.mutate(ns, section, expectedRevision);
            }
            catch (error) {
                return settingsErrorToResult(error, ns, method);
            }
            const descriptor = settings.describe({ redactSecrets: true }).find((d) => String(d.ns) === String(ns));
            if (descriptor === undefined) {
                return {
                    ok: false,
                    code: 'internal',
                    message: `${LOG_PREFIX}:settings.${method} namespace disposed after write`,
                    details: { ns },
                };
            }
            return { ok: true, value: toNamespaceView(descriptor) };
        },
        update(ns, section, expectedRevision) {
            return api._write('update', ns, section, expectedRevision);
        },
        replace(ns, section, expectedRevision) {
            return api._write('replace', ns, section, expectedRevision);
        },
        mutate(ns, ops, expectedRevision) {
            return api._write('mutate', ns, ops, expectedRevision);
        },
        namespace(id) {
            const make = module?.settingsNamespace;
            if (typeof make !== 'function') {
                // No dsh-settings: hand back the raw id. Callers only pass it straight
                // back into this facade, so an opaque handle and a string behave alike.
                return id;
            }
            return make(id);
        },
        installSection(consumerCtx, ns, schema, entry, hooks) {
            const install = module?.installSettingsSection;
            if (typeof install === 'function') {
                install(consumerCtx, ns, schema, entry, hooks);
                return true;
            }
            // dsh ≥ 0.1.2-alpha.2 dropped the installSettingsSection module export
            // (settingsNamespace → parseSettingsNamespace, also unexported) while
            // keeping the settings service register() contract identical. Fall back
            // to a faithful port of the alpha.1 semantics so optional-settings
            // consumers keep their user layer on new versions.
            return installSettingsSectionFallback(consumerCtx, ns, schema, entry, hooks);
        },
        isConflictError(error) {
            const Ctor = module?.SettingsConflictError;
            if (typeof Ctor === 'function' && error instanceof Ctor)
                return true;
            // Structural fallback: dsh marks conflicts with expected/actual revisions.
            return (error !== null &&
                typeof error === 'object' &&
                ('expected' in error || 'actual' in error));
        },
    };
    return api;
}
//# sourceMappingURL=settings.js.map