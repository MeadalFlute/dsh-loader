/** Tracks resources even when async setup finishes after disposal. */
export class ResourceScope {
    closed = false;
    resources = new Set();
    get disposed() { return this.closed; }
    add(dispose) {
        let active = true;
        const release = () => { if (!active)
            return; active = false; this.resources.delete(release); dispose(); };
        if (this.closed)
            release();
        else
            this.resources.add(release);
        return release;
    }
    dispose = () => {
        if (this.closed)
            return;
        this.closed = true;
        const errors = [];
        for (const release of [...this.resources].reverse()) {
            try {
                release();
            }
            catch (error) {
                errors.push(error);
            }
        }
        if (errors.length)
            throw new AggregateError(errors, 'Resource cleanup failed');
    };
}
export function ownedScope(owner) {
    const scope = new ResourceScope();
    owner?.effect?.(() => scope.dispose);
    return scope;
}
/** Registration tokens make out-of-order removal independent of value equality. */
export class AliasTable {
    values = new Map();
    registrations = new Map();
    register(entries) {
        const token = Symbol();
        this.registrations.set(token, { ...entries });
        this.refresh();
        return () => { if (this.registrations.delete(token))
            this.refresh(); };
    }
    refresh() {
        this.values.clear();
        for (const entries of this.registrations.values())
            for (const [key, value] of Object.entries(entries))
                this.values.set(key, value);
    }
}
//# sourceMappingURL=lifecycle.js.map