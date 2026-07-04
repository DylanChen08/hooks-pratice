export declare function useCancelRequest(): {
    signal: AbortSignal;
    controller: import("vue").ShallowRef<AbortController, AbortController>;
    renew: () => AbortSignal;
    cancel: (reason?: string) => void;
};
//# sourceMappingURL=useCancelRequest.d.ts.map