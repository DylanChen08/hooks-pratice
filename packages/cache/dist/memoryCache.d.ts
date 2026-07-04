import { type ShallowRef } from "vue";
import { type CacheDriver } from "@enterprise-hooks/core";
export type CacheOptions = {
    namespace?: string;
    ttl?: number;
};
export declare function createMemoryCache(namespace?: string): CacheDriver;
export type UseMemoryCacheReturn<T> = {
    state: ShallowRef<T>;
    set(value: T): void;
    remove(): void;
    cache: CacheDriver;
};
export declare function useMemoryCache<T>(key: string, initialValue: T, options?: CacheOptions): UseMemoryCacheReturn<T>;
//# sourceMappingURL=memoryCache.d.ts.map