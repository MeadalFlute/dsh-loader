const KEY = Symbol.for('dshloader.patch.registry.v2');
function registry() {
    const scope = globalThis;
    return scope[KEY] ??= { slots: new WeakMap(), layers: new WeakMap() };
}
function unwrap(fn) {
    let layer = registry().layers.get(fn);
    while (layer && !layer.active) {
        fn = layer.original;
        layer = registry().layers.get(fn);
    }
    return fn;
}
export function patchSlot(target, key, wrap, options = {}) {
    if (target === null || !['object', 'function'].includes(typeof target))
        throw new TypeError('dshloader.patch: target must be an object');
    if (typeof wrap !== 'function')
        throw new TypeError('dshloader.patch: wrap must be a function');
    const object = target;
    const current = object[key];
    if (typeof current !== 'function')
        throw new TypeError(`dshloader.patch: ${String(key)} is ${typeof current}, not a function`);
    const reg = registry();
    let table = reg.slots.get(target);
    if (!table)
        reg.slots.set(target, table = new Map());
    let layers = table.get(key);
    if (!layers)
        table.set(key, layers = new Set());
    const previous = options.id ? [...layers].filter(layer => layer.id === options.id && layer.active) : [];
    const original = unwrap(current);
    const implementation = wrap(original);
    if (typeof implementation !== 'function')
        throw new TypeError('dshloader.patch: wrap must return a function');
    const layer = { original, wrapper: undefined, active: true, id: options.id ?? 'anonymous' };
    layer.wrapper = new Proxy(original, {
        apply(_target, self, args) { return Reflect.apply(layer.active ? implementation : unwrap(original), self, args); },
        construct(_target, args, newTarget) { return Reflect.construct(layer.active ? implementation : unwrap(original), args, newTarget); },
    });
    try {
        object[key] = layer.wrapper;
    }
    catch (cause) {
        throw new Error('dshloader.patch: slot is read-only or frozen', { cause });
    }
    if (object[key] !== layer.wrapper)
        throw new Error('dshloader.patch: slot is not writable');
    for (const old of previous) {
        old.active = false;
        layers.delete(old);
    }
    layers.add(layer);
    reg.layers.set(layer.wrapper, layer);
    const handle = {
        get active() { return layer.active; },
        get original() { return unwrap(original); },
        dispose() {
            if (!layer.active)
                return;
            layer.active = false;
            layers.delete(layer);
            if (object[key] === layer.wrapper)
                object[key] = unwrap(original);
            if (!layers.size)
                table.delete(key);
        },
    };
    try {
        options.owner?.effect(() => handle.dispose);
    }
    catch (error) {
        handle.dispose();
        throw error;
    }
    return handle;
}
export function isPatched(target, key) {
    return [...(registry().slots.get(target)?.get(key) ?? [])].some(layer => layer.active);
}
export function patchIdOf(target, key) {
    const layer = registry().layers.get(target[key]);
    return layer?.active ? layer.id : undefined;
}
export function createPatchAPI(owner) {
    return {
        method: (target, key, wrap, options) => patchSlot(target, key, wrap, { owner, ...options }),
        global: (key, wrap, options = {}) => patchSlot(options.scope ?? globalThis, key, wrap, { owner, ...options }),
        slot: (target, key, wrap, options) => patchSlot(target, key, wrap, { owner, ...options }), isPatched, patchIdOf,
    };
}
//# sourceMappingURL=patch.js.map