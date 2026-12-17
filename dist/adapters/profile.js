import { isAbsolute, join } from 'node:path';
const managerPackage = '@deepseek-ai/dsh-plugin-manager';
const atomicWritePackage = '@deepseek-ai/dsh-atomic-write';
export function createProfileAPI(ctx) {
    let atomicWrite;
    const directory = () => {
        const value = ctx.get('profileContext')?.dir;
        if (typeof value !== 'string' || !isAbsolute(value)) {
            throw new Error('DSH 未提供当前配置档目录。');
        }
        return value;
    };
    const files = () => atomicWrite ??= (async () => {
        const loader = ctx.get('loader');
        const loaded = typeof loader?.import === 'function'
            ? await loader.import(atomicWritePackage)
            : await import(atomicWritePackage);
        if (typeof loaded.withFileLock !== 'function' || typeof loaded.writeFileAtomic !== 'function') {
            throw new Error('DSH 未提供配置档文件锁和原子写入接口。');
        }
        return loaded;
    })();
    const managerEntry = () => {
        const manager = ctx.get('pluginManager');
        const editor = ctx.get('configEditor');
        const entry = editor?.entries().find(row => row.options.id === 'plugin-manager' && row.options.name === managerPackage);
        if (!editor || !entry?.fiber || typeof manager?.registries !== 'function') {
            throw new Error('DSH 插件管理器尚未就绪。');
        }
        return { manager, editor, entry };
    };
    const stale = () => new Error('DSH 插件管理器配置已变化，请重新打开窗口。');
    return {
        get directory() { return directory(); },
        async readPluginRegistries() {
            const { manager, entry } = managerEntry();
            const revision = JSON.stringify(entry.options.config ?? {});
            const fiber = entry.fiber;
            const registries = await manager.registries();
            const current = managerEntry();
            if (current.entry.fiber !== fiber || JSON.stringify(current.entry.options.config ?? {}) !== revision) {
                throw stale();
            }
            return { ...registries, revision };
        },
        async writePluginRegistries(expectedRevision, registry, fallbackRegistries) {
            const { editor, entry } = managerEntry();
            await editor.edit(entry, current => {
                if (JSON.stringify(current) !== expectedRevision) {
                    throw stale();
                }
                return { ...current, registry, fallbackRegistries: [...fallbackRegistries] };
            });
        },
        async withPackageLock(operation, options) {
            return (await files()).withFileLock(join(directory(), 'package.json'), operation, options);
        },
        async writeFileAtomic(filename, content, options) {
            await (await files()).writeFileAtomic(filename, content, options);
        },
    };
}
//# sourceMappingURL=profile.js.map