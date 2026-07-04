import type { CacheDriver, Logger, PermissionRuntime } from "./types";
import { type EventBus } from "./eventBus";
export type HookRuntime = {
    cache?: CacheDriver;
    permission?: PermissionRuntime;
    eventBus: EventBus;
    logger: Logger;
};
export type HookRuntimeOptions = Partial<Omit<HookRuntime, "eventBus" | "logger">> & {
    eventBus?: EventBus;
    logger?: Logger;
};
export declare function createHookRuntime(options?: HookRuntimeOptions): HookRuntime;
export declare function configureHookRuntime(runtime: HookRuntime): void;
export declare function provideHookRuntime(runtime: HookRuntime): void;
export declare function useHookRuntime(): HookRuntime;
//# sourceMappingURL=runtime.d.ts.map