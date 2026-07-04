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
export declare function useRequest<TData, TArgs extends unknown[] = []>(service: (signal: AbortSignal, ...args: TArgs) => Promise<TData>, options?: UseRequestOptions<TArgs, TData>): {
    data: import("vue").ShallowRef<TData | undefined, TData | undefined>;
    error: import("vue").ShallowRef<unknown, unknown>;
    status: import("vue").ShallowRef<RequestStatus, RequestStatus>;
    loading: import("vue").ComputedRef<boolean>;
    run: (...args: TArgs) => Promise<TData | undefined>;
    refresh: () => Promise<TData | undefined>;
    cancel: () => void;
};
//# sourceMappingURL=useRequest.d.ts.map