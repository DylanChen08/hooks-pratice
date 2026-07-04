import { shallowRef } from "vue";
import { normalizeKey } from "@enterprise-hooks/core";
export function createMemoryCache(namespace = "memory") {
    const store = new Map();
    const resolve = (key) => normalizeKey(key, namespace);
    const isExpired = (record) => record.expiresAt !== null && Date.now() > record.expiresAt;
    return {
        get(key) {
            const resolved = resolve(key);
            const record = store.get(resolved);
            if (!record)
                return undefined;
            if (isExpired(record)) {
                store.delete(resolved);
                return undefined;
            }
            return record.value;
        },
        set(key, value, ttl) {
            store.set(resolve(key), {
                value,
                createdAt: Date.now(),
                expiresAt: ttl ? Date.now() + ttl : null
            });
        },
        delete(key) {
            store.delete(resolve(key));
        },
        clear(targetNamespace = namespace) {
            const prefix = `${targetNamespace}:`;
            [...store.keys()].forEach((key) => {
                if (key.startsWith(prefix))
                    store.delete(key);
            });
        },
        has(key) {
            return this.get(key) !== undefined;
        }
    };
}
export function useMemoryCache(key, initialValue, options = {}) {
    const cache = createMemoryCache(options.namespace);
    const cached = cache.get(key);
    const state = shallowRef(cached ?? initialValue);
    function set(value) {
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
//# sourceMappingURL=memoryCache.js.map