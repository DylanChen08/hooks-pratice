export type RequestCacheOptions = {
    ttl?: number;
    dedupe?: boolean;
};
export declare function useRequestCache(): {
    remember: <T>(key: string, loader: () => Promise<T>, options?: RequestCacheOptions) => Promise<T>;
    cache: import("packages/core/dist").CacheDriver;
};
//# sourceMappingURL=requestCache.d.ts.map