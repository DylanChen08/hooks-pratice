import { shallowRef, type ShallowRef } from "vue";
import { normalizeKey, type CacheDriver, type CacheRecord } from "@enterprise-hooks/core";

export type CacheOptions = {
  namespace?: string;
  ttl?: number;
};

export function createMemoryCache(namespace = "memory"): CacheDriver {
  const store = new Map<string, CacheRecord<unknown>>();

  const resolve = (key: string) => normalizeKey(key, namespace);
  const isExpired = (record: CacheRecord<unknown>) =>
    record.expiresAt !== null && Date.now() > record.expiresAt;

  return {
    get<T>(key: string): T | undefined {
      const resolved = resolve(key);
      const record = store.get(resolved);
      if (!record) return undefined;
      if (isExpired(record)) {
        store.delete(resolved);
        return undefined;
      }
      return record.value as T;
    },
    set<T>(key: string, value: T, ttl?: number) {
      store.set(resolve(key), {
        value,
        createdAt: Date.now(),
        expiresAt: ttl ? Date.now() + ttl : null
      });
    },
    delete(key: string) {
      store.delete(resolve(key));
    },
    clear(targetNamespace = namespace) {
      const prefix = `${targetNamespace}:`;
      [...store.keys()].forEach((key) => {
        if (key.startsWith(prefix)) store.delete(key);
      });
    },
    has(key: string) {
      return this.get(key) !== undefined;
    }
  };
}

export type UseMemoryCacheReturn<T> = {
  state: ShallowRef<T>;
  set(value: T): void;
  remove(): void;
  cache: CacheDriver;
};

export function useMemoryCache<T>(
  key: string,
  initialValue: T,
  options: CacheOptions = {}
): UseMemoryCacheReturn<T> {
  const cache = createMemoryCache(options.namespace);
  const cached = cache.get<T>(key);
  const state = shallowRef<T>(cached ?? initialValue);

  function set(value: T) {
    state.value = value;
    cache.set(key, value, options.ttl);
  }

  function remove() {
    cache.delete(key);
  }

  if (cached === undefined) {
    cache.set(key, initialValue, options.ttl);
  }

  return { state, set, remove, cache };
}
