import { ref, watch, type Ref } from "vue";
import { normalizeKey, type CacheDriver, type CacheRecord } from "@enterprise-hooks/core";

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">;

function createStorageCache(storage: StorageLike, namespace: string): CacheDriver {
  const resolve = (key: string) => normalizeKey(key, namespace);

  function read(key: string): CacheRecord<unknown> | undefined {
    const raw = storage.getItem(resolve(key));
    if (!raw) return undefined;
    const record = JSON.parse(raw) as CacheRecord<unknown>;
    if (record.expiresAt !== null && Date.now() > record.expiresAt) {
      storage.removeItem(resolve(key));
      return undefined;
    }
    return record;
  }

  return {
    get<T>(key: string): T | undefined {
      return read(key)?.value as T | undefined;
    },
    set<T>(key: string, value: T, ttl?: number) {
      storage.setItem(
        resolve(key),
        JSON.stringify({
          value,
          createdAt: Date.now(),
          expiresAt: ttl ? Date.now() + ttl : null
        })
      );
    },
    delete(key: string) {
      storage.removeItem(resolve(key));
    },
    clear(targetNamespace = namespace) {
      const prefix = `${targetNamespace}:`;
      for (let index = storage.length - 1; index >= 0; index -= 1) {
        const key = storage.key(index);
        if (key?.startsWith(prefix)) storage.removeItem(key);
      }
    },
    has(key: string) {
      return read(key) !== undefined;
    }
  };
}

export const createLocalStorageCache = (namespace = "local") =>
  createStorageCache(window.localStorage, namespace);

export const createSessionStorageCache = (namespace = "session") =>
  createStorageCache(window.sessionStorage, namespace);

export function useLocalStorageState<T>(key: string, initialValue: T, ttl?: number): Ref<T> {
  const cache = createLocalStorageCache();
  const state = ref((cache.get<T>(key) ?? initialValue) as T) as Ref<T>;
  watch(state, (value) => cache.set(key, value, ttl), { deep: true, immediate: true });
  return state;
}

export function useSessionCache<T>(key: string, initialValue: T, ttl?: number): Ref<T> {
  const cache = createSessionStorageCache();
  const state = ref((cache.get<T>(key) ?? initialValue) as T) as Ref<T>;
  watch(state, (value) => cache.set(key, value, ttl), { deep: true, immediate: true });
  return state;
}
