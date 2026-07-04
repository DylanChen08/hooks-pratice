import { createMemoryCache } from "./memoryCache";

const requestCache = createMemoryCache("request");
const inflight = new Map<string, Promise<unknown>>();

export type RequestCacheOptions = {
  ttl?: number;
  dedupe?: boolean;
};

export function useRequestCache() {
  async function remember<T>(key: string, loader: () => Promise<T>, options: RequestCacheOptions = {}) {
    const cached = requestCache.get<T>(key);
    if (cached !== undefined) return cached;

    if (options.dedupe !== false && inflight.has(key)) {
      return inflight.get(key) as Promise<T>;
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
