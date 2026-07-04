import { computed, getCurrentScope, onScopeDispose, shallowRef } from "vue";
import { normalizeKey, useHookRuntime } from "@enterprise-hooks/core";
import { useRequestCache } from "@enterprise-hooks/cache";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
export function useRequest(service, options = {}) {
    const runtime = useHookRuntime();
    const requestCache = useRequestCache();
    const data = shallowRef();
    const error = shallowRef(null);
    const status = shallowRef("idle");
    const activeCount = shallowRef(0);
    const controller = shallowRef(null);
    let runId = 0;
    const loading = computed(() => activeCount.value > 0);
    function cancel() {
        controller.value?.abort("cancelled");
        status.value = "cancelled";
        activeCount.value = Math.max(0, activeCount.value - 1);
    }
    async function executeWithRetry(signal, args) {
        const attempts = (options.retry ?? 0) + 1;
        let lastError;
        for (let attempt = 1; attempt <= attempts; attempt += 1) {
            try {
                return await service(signal, ...args);
            }
            catch (err) {
                if (signal.aborted)
                    throw err;
                lastError = err;
                if (attempt < attempts) {
                    await sleep(options.retryDelay ?? 300);
                }
            }
        }
        throw lastError;
    }
    async function run(...args) {
        if (loading.value && options.concurrency === "drop")
            return data.value;
        if (loading.value && options.concurrency !== "parallel")
            cancel();
        const currentId = ++runId;
        const nextController = new AbortController();
        controller.value = nextController;
        activeCount.value += 1;
        status.value = "loading";
        error.value = null;
        const cacheKey = typeof options.cacheKey === "function"
            ? normalizeKey(options.cacheKey(...args), "request")
            : options.cacheKey;
        try {
            const loader = () => executeWithRetry(nextController.signal, args);
            const result = cacheKey
                ? await requestCache.remember(cacheKey, loader, {
                    ttl: options.cacheTime,
                    dedupe: options.dedupe
                })
                : await loader();
            if (options.concurrency === "parallel" || currentId === runId) {
                data.value = result;
                status.value = "success";
                options.onSuccess?.(result);
            }
            return result;
        }
        catch (err) {
            if (nextController.signal.aborted) {
                status.value = "cancelled";
            }
            else {
                error.value = err;
                status.value = "error";
                runtime.logger.error(err);
                options.onError?.(err);
            }
            throw err;
        }
        finally {
            activeCount.value = Math.max(0, activeCount.value - 1);
        }
    }
    if (options.immediate) {
        void run(...(options.defaultParams ?? []));
    }
    if (getCurrentScope()) {
        onScopeDispose(cancel);
    }
    return {
        data,
        error,
        status,
        loading,
        run,
        refresh: () => run(...(options.defaultParams ?? [])),
        cancel
    };
}
//# sourceMappingURL=useRequest.js.map