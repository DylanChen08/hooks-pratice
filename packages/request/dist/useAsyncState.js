import { shallowRef } from "vue";
export function useAsyncState(initialValue) {
    const data = shallowRef(initialValue);
    const loading = shallowRef(false);
    const error = shallowRef(null);
    async function execute(task) {
        loading.value = true;
        error.value = null;
        try {
            data.value = await task();
            return data.value;
        }
        catch (err) {
            error.value = err;
            throw err;
        }
        finally {
            loading.value = false;
        }
    }
    return { data, loading, error, execute };
}
//# sourceMappingURL=useAsyncState.js.map