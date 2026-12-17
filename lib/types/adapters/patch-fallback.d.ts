export declare function patchFamily(version: string): string;
export declare function nearestLowerPatch<T>(version: string, entries: readonly T[], patchOf: (entry: T) => string): T | undefined;
