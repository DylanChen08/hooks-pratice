import { getCurrentScope, onScopeDispose } from "vue";
export function createEventBus() {
    const listeners = new Map();
    const on = (event, handler) => {
        const bucket = listeners.get(event) ?? new Set();
        bucket.add(handler);
        listeners.set(event, bucket);
        const stop = () => off(event, handler);
        if (getCurrentScope()) {
            onScopeDispose(stop);
        }
        return stop;
    };
    const once = (event, handler) => {
        const wrapped = ((payload) => {
            off(event, wrapped);
            handler(payload);
        });
        return on(event, wrapped);
    };
    const off = (event, handler) => {
        listeners.get(event)?.delete(handler);
    };
    const emit = (event, payload) => {
        listeners.get(event)?.forEach((handler) => handler(payload));
    };
    return {
        on,
        once,
        off,
        emit,
        clear: () => listeners.clear()
    };
}
const defaultBus = createEventBus();
export function useEventBus() {
    return defaultBus;
}
//# sourceMappingURL=eventBus.js.map