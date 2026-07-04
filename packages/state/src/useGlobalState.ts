import { ref, type Ref } from "vue";
import { normalizeKey } from "@enterprise-hooks/core";

const states = new Map<string, Ref<unknown>>();

export function useGlobalState<T>(key: string, initialValue: T): Ref<T> {
  const resolved = normalizeKey(key, "global");
  if (!states.has(resolved)) {
    states.set(resolved, ref(initialValue));
  }
  return states.get(resolved) as Ref<T>;
}

export function resetGlobalState(key?: string) {
  if (!key) {
    states.clear();
    return;
  }
  states.delete(normalizeKey(key, "global"));
}
