import { type SessionSnapshot } from '../sessions.js';
/** adapter 使用的官方持久化句柄子集。 */
export interface StorageHandle {
    header: Record<string, unknown>;
    inheritedEventCount: number;
    read(): Promise<{
        events: readonly Record<string, unknown>[];
    }>;
    flush(): Promise<void>;
    close(): Promise<void>;
}
/** 通过服务公开方法获取文件位置和独占写 lease。 */
export interface SessionPersistence {
    open(id: string, access: 'read' | 'write'): Promise<StorageHandle>;
    stat(id: string): Promise<{
        header: Record<string, unknown>;
        location?: {
            kind: string;
            path: string;
        };
    } | undefined>;
}
/** 官方 catalog 对当前版本的编码及完整校验操作。 */
export interface SessionCodec {
    currentVersion: number;
    encodeCurrentHeader(header: Record<string, unknown>, inheritedEventCount: number): Record<string, unknown>;
    encodeCurrentEvent(event: Record<string, unknown>): Record<string, unknown>;
    createRestore(header: unknown, options: {
        recovery: 'strict';
        validation: 'current';
    }): {
        decodeRow(row: unknown): void;
        finish(): {
            inheritedEventCount: number;
        };
    };
}
/** 返回已关闭读取句柄的独立逻辑快照。 */
export declare function readStoredSession(persistence: SessionPersistence, sessionId: string): Promise<SessionSnapshot>;
/** 预先编码和严格回读，避免处置原 Agent 后才发现历史不合法。 */
export declare function encodeSessionSnapshot(codec: SessionCodec, sessionId: string, snapshot: SessionSnapshot): {
    header: Buffer;
    body: Buffer;
};
/** 原 Agent 必须已完成 dispose；写句柄关闭前始终持有官方 lease。 */
export declare function replaceStoredSession(persistence: SessionPersistence, codec: SessionCodec, sessionId: string, snapshot: SessionSnapshot): Promise<void>;
