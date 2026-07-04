import { type Ref } from "vue";
import { type CacheDriver } from "@enterprise-hooks/core";
export declare const createLocalStorageCache: (namespace?: string) => CacheDriver;
export declare const createSessionStorageCache: (namespace?: string) => CacheDriver;
export declare function useLocalStorageState<T>(key: string, initialValue: T, ttl?: number): Ref<T>;
export declare function useSessionCache<T>(key: string, initialValue: T, ttl?: number): Ref<T>;
//# sourceMappingURL=storageCache.d.ts.map