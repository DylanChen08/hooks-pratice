import { shallowRef, type ShallowRef } from "vue";

export type UseAsyncStateReturn<T> = {
  data: ShallowRef<T | undefined>;
  loading: ShallowRef<boolean>;
  error: ShallowRef<unknown>;
  execute(task: () => Promise<T>): Promise<T | undefined>;
};

export function useAsyncState<T>(initialValue?: T): UseAsyncStateReturn<T> {
  const data = shallowRef<T | undefined>(initialValue);
  const loading = shallowRef(false);
  const error = shallowRef<unknown>(null);

  async function execute(task: () => Promise<T>) {
    loading.value = true;
    error.value = null;
    try {
      data.value = await task();
      return data.value;
    } catch (err) {
      error.value = err;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  return { data, loading, error, execute };
}
