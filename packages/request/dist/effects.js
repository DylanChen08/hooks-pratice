import { watch } from "vue";
export function useDebounceEffect(source, effect, delay = 300) {
    let timer;
    return watch(source, (value) => {
        clearTimeout(timer);
        timer = setTimeout(() => effect(value), delay);
    });
}
export function useThrottleEffect(source, effect, delay = 300) {
    let last = 0;
    let timer;
    return watch(source, (value) => {
        const now = Date.now();
        const remaining = delay - (now - last);
        clearTimeout(timer);
        if (remaining <= 0) {
            last = now;
            effect(value);
            return;
        }
        timer = setTimeout(() => {
            last = Date.now();
            effect(value);
        }, remaining);
    });
}
//# sourceMappingURL=effects.js.map