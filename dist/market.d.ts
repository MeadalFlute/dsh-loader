import type { CordisContext } from './types.js';
interface MarketVersion {
    version: string;
    source: {
        type: string;
        registry?: string;
    };
    compatibility: {
        compatible: boolean;
    };
}
interface MarketEntry {
    name: string;
    versions: MarketVersion[];
    defaultVersion?: string;
    installation: {
        status: string;
        installedVersion?: string;
    };
}
type Tags = Record<string, unknown>;
type ReadTags = (name: string, registry?: string) => Promise<Tags>;
/** Only tagged, indexed, compatible npm releases can become the default. */
export declare function preferNewestTag(entry: MarketEntry, readTags: ReadTags): Promise<MarketEntry>;
/** Scoped to the market's default selection; explicit install requests stay exact. */
export declare function installMarketVersionPolicy(ctx: CordisContext, enabled: () => boolean, fetcher?: typeof fetch): () => void;
export {};
