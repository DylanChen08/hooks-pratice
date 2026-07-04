import { type WatchSource } from "vue";
export declare function useDebounceEffect<T>(source: WatchSource<T>, effect: (value: T) => void, delay?: number): import("vue").WatchHandle;
export declare function useThrottleEffect<T>(source: WatchSource<T>, effect: (value: T) => void, delay?: number): import("vue").WatchHandle;
//# sourceMappingURL=effects.d.ts.map