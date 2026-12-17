/** Browser-safe selection for numeric patch families; ranges belong to the host registry. */
function parsePatch(value) {
    const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(value);
    if (!match)
        return undefined;
    const parsed = [Number(match[1]), Number(match[2]), Number(match[3])];
    return parsed.every(Number.isSafeInteger) ? parsed : undefined;
}
function compare(a, b) {
    return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}
export function patchFamily(version) {
    return version.split(/[-+]/, 1)[0];
}
export function nearestLowerPatch(version, entries, patchOf) {
    const target = parsePatch(patchFamily(version));
    if (!target)
        return undefined;
    let best;
    let bestPatch;
    for (const entry of entries) {
        const patch = parsePatch(patchOf(entry));
        if (!patch || patch[0] !== target[0] || compare(patch, target) >= 0)
            continue;
        if (!bestPatch || compare(patch, bestPatch) >= 0) {
            best = entry;
            bestPatch = patch;
        }
    }
    return best;
}
//# sourceMappingURL=patch-fallback.js.map