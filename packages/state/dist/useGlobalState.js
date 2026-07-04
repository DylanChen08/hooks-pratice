import { ref } from "vue";
import { normalizeKey } from "@enterprise-hooks/core";
const states = new Map();
export function useGlobalState(key, initialValue) {
    const resolved = normalizeKey(key, "global");
    if (!states.has(resolved)) {
        states.set(resolved, ref(initialValue));
    }
    return states.get(resolved);
}
export function resetGlobalState(key) {
    if (!key) {
        states.clear();
        return;
    }
    states.delete(normalizeKey(key, "global"));
}
//# sourceMappingURL=useGlobalState.js.map