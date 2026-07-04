import { getCurrentInstance, inject, provide } from "vue";
import type { CacheDriver, Logger, PermissionRuntime } from "./types";
import { createEventBus, type EventBus } from "./eventBus";

const runtimeKey = Symbol("enterprise-hook-runtime");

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

export function createHookRuntime(options: HookRuntimeOptions = {}): HookRuntime {
  return {
    cache: options.cache,
    permission: options.permission,
    eventBus: options.eventBus ?? createEventBus(),
    logger: options.logger ?? console
  };
}

let globalRuntime: HookRuntime = createHookRuntime();

export function configureHookRuntime(runtime: HookRuntime): void {
  globalRuntime = runtime;
}

export function provideHookRuntime(runtime: HookRuntime): void {
  configureHookRuntime(runtime);
  provide(runtimeKey, runtime);
}

export function useHookRuntime(): HookRuntime {
  if (!getCurrentInstance()) {
    return globalRuntime;
  }
  return inject(runtimeKey, globalRuntime);
}
