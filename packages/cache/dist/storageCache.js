import { ref, watch } from "vue";
import { normalizeKey } from "@enterprise-hooks/core";
function createStorageCache(storage, namespace) {
    const resolve = (key) => normalizeKey(key, namespace);
    function read(key) {
        const raw = storage.getItem(resolve(key));
        if (!raw)
            return undefined;
        const record = JSON.parse(raw);
        if (record.expiresAt !== null && Date.now() > record.expiresAt) {
            storage.removeItem(resolve(key));
            return undefined;
        }
        return record;
    }
    return {
        get(key) {
            return read(key)?.value;
        },
        set(key, value, ttl) {
            storage.setItem(resolve(key), JSON.stringify({
                value,
                createdAt: Date.now(),
                expiresAt: ttl ? Date.now() + ttl : null
            }));
        },
        delete(key) {
            storage.removeItem(resolve(key));
        },
        clear(targetNamespace = namespace) {
            const prefix = `${targetNamespace}:`;
            for (let index = storage.length - 1; index >= 0; index -= 1) {
                const key = storage.key(index);
                if (key?.startsWith(prefix))
                    storage.removeItem(key);
            }
        },
        has(key) {
            return read(key) !== undefined;
        }
    };
}
export const createLocalStorageCache = (namespace = "local") => createStorageCache(window.localStorage, namespace);
export const createSessionStorageCache = (namespace = "session") => createStorageCache(window.sessionStorage, namespace);
export function useLocalStorageState(key, initialValue, ttl) {
    const cache = createLocalStorageCache();
    const state = ref((cache.get(key) ?? initialValue));
    watch(state, (value) => cache.set(key, value, ttl), { deep: true, immediate: true });
    return state;
}
export function useSessionCache(key, initialValue, ttl) {
    const cache = createSessionStorageCache();
    const state = ref((cache.get(key) ?? initialValue));
    watch(state, (value) => cache.set(key, value, ttl), { deep: true, immediate: true });
    return state;
}
//# sourceMappingURL=storageCache.js.map