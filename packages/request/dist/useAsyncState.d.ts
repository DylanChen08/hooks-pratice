import { type ShallowRef } from "vue";
export type UseAsyncStateReturn<T> = {
    data: ShallowRef<T | undefined>;
    loading: ShallowRef<boolean>;
    error: ShallowRef<unknown>;
    execute(task: () => Promise<T>): Promise<T | undefined>;
};
export declare function useAsyncState<T>(initialValue?: T): UseAsyncStateReturn<T>;
//# sourceMappingURL=useAsyncState.d.ts.map