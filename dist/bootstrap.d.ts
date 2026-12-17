export declare const BRIDGE_PREFIX = "/api/dshloader";
export interface BootDescriptor {
    protocolVersion: 2;
    loaderVersion: string;
    dshVersion: string;
    adapterId: string;
    exposeAllNamespaces: boolean;
    bridgePrefix: string;
    aliases: Record<string, string>;
    capabilities: {
        config: true;
        configUI: 'settings' | 'plugins';
    };
}
export declare function createBootDescriptor(dshVersion: string, adapterId: string, exposeAllNamespaces?: boolean): BootDescriptor;
export declare function validateBoot(value: unknown): BootDescriptor;
