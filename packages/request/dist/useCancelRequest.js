import { getCurrentScope, onScopeDispose, shallowRef } from "vue";
export function useCancelRequest() {
    const controller = shallowRef(new AbortController());
    function renew() {
        controller.value.abort();
        controller.value = new AbortController();
        return controller.value.signal;
    }
    function cancel(reason) {
        controller.value.abort(reason);
    }
    if (getCurrentScope()) {
        onScopeDispose(cancel);
    }
    return {
        signal: controller.value.signal,
        controller,
        renew,
        cancel
    };
}
//# sourceMappingURL=useCancelRequest.js.map