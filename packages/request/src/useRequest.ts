import { computed, getCurrentScope, onScopeDispose, shallowRef } from "vue";
import { normalizeKey, useHookRuntime } from "@enterprise-hooks/core";
import { useRequestCache } from "@enterprise-hooks/cache";

export type RequestStatus = "idle" | "loading" | "success" | "error" | "cancelled";

export type UseRequestOptions<TArgs extends unknown[], TData> = {
  immediate?: boolean;
  defaultParams?: TArgs;
  retry?: number;
  retryDelay?: number;
  cacheKey?: string | ((...args: TArgs) => unknown);
  cacheTime?: number;
  dedupe?: boolean;
  concurrency?: "drop" | "switch" | "parallel";
  onSuccess?: (data: TData) => void;
  onError?: (error: unknown) => void;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function useRequest<TData, TArgs extends unknown[] = []>(
  service: (signal: AbortSignal, ...args: TArgs) => Promise<TData>,
  options: UseRequestOptions<TArgs, TData> = {}
) {
  const runtime = useHookRuntime();
  const requestCache = useRequestCache();
  const data = shallowRef<TData>();
  const error = shallowRef<unknown>(null);
  const status = shallowRef<RequestStatus>("idle");
  const activeCount = shallowRef(0);
  const controller = shallowRef<AbortController | null>(null);
  let runId = 0;

  const loading = computed(() => activeCount.value > 0);

  function cancel() {
    controller.value?.abort("cancelled");
    status.value = "cancelled";
    activeCount.value = Math.max(0, activeCount.value - 1);
  }

  async function executeWithRetry(signal: AbortSignal, args: TArgs) {
    const attempts = (options.retry ?? 0) + 1;
    let lastError: unknown;

    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      try {
        return await service(signal, ...args);
      } catch (err) {
        if (signal.aborted) throw err;
        lastError = err;
        if (attempt < attempts) {
          await sleep(options.retryDelay ?? 300);
        }
      }
    }
    throw lastError;
  }

  async function run(...args: TArgs) {
    if (loading.value && options.concurrency === "drop") return data.value;
    if (loading.value && options.concurrency !== "parallel") cancel();

    const currentId = ++runId;
    const nextController = new AbortController();
    controller.value = nextController;
    activeCount.value += 1;
    status.value = "loading";
    error.value = null;

    const cacheKey =
      typeof options.cacheKey === "function"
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
    } catch (err) {
      if (nextController.signal.aborted) {
        status.value = "cancelled";
      } else {
        error.value = err;
        status.value = "error";
        runtime.logger.error(err);
        options.onError?.(err);
      }
      throw err;
    } finally {
      activeCount.value = Math.max(0, activeCount.value - 1);
    }
  }

  if (options.immediate) {
    void run(...((options.defaultParams ?? []) as TArgs));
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
    refresh: () => run(...((options.defaultParams ?? []) as TArgs)),
    cancel
  };
}
