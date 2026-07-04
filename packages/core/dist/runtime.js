import { getCurrentInstance, inject, provide } from "vue";
import { createEventBus } from "./eventBus";
const runtimeKey = Symbol("enterprise-hook-runtime");
export function createHookRuntime(options = {}) {
    return {
        cache: options.cache,
        permission: options.permission,
        eventBus: options.eventBus ?? createEventBus(),
        logger: options.logger ?? console
    };
}
let globalRuntime = createHookRuntime();
export function configureHookRuntime(runtime) {
    globalRuntime = runtime;
}
export function provideHookRuntime(runtime) {
    configureHookRuntime(runtime);
    provide(runtimeKey, runtime);
}
export function useHookRuntime() {
    if (!getCurrentInstance()) {
        return globalRuntime;
    }
    return inject(runtimeKey, globalRuntime);
}
//# sourceMappingURL=runtime.js.map