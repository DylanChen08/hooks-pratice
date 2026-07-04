import { createMemoryCache } from "./memoryCache";
const requestCache = createMemoryCache("request");
const inflight = new Map();
export function useRequestCache() {
    async function remember(key, loader, options = {}) {
        const cached = requestCache.get(key);
        if (cached !== undefined)
            return cached;
        if (options.dedupe !== false && inflight.has(key)) {
            return inflight.get(key);
        }
        const task = loader()
            .then((value) => {
            requestCache.set(key, value, options.ttl);
            return value;
        })
            .finally(() => inflight.delete(key));
        inflight.set(key, task);
        return task;
    }
    return { remember, cache: requestCache };
}
//# sourceMappingURL=requestCache.js.map