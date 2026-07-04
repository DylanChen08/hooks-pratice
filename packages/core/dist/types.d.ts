export type MaybePromise<T> = T | Promise<T>;
export type CacheRecord<T> = {
    value: T;
    expiresAt: number | null;
    createdAt: number;
};
export type CacheDriver = {
    get<T>(key: string): T | undefined;
    set<T>(key: string, value: T, ttl?: number): void;
    delete(key: string): void;
    clear(namespace?: string): void;
    has(key: string): boolean;
};
export type Logger = Pick<Console, "debug" | "info" | "warn" | "error">;
export type PermissionRuntime = {
    can(permission: string, resource?: unknown): boolean;
};
//# sourceMappingURL=types.d.ts.map