export type GuideStep = {
    id: string;
    target?: string;
    title: string;
    content: string;
};
export type GuideOptions = {
    id: string;
    steps: GuideStep[];
    force?: boolean;
};
export declare function useGuide(options: GuideOptions): {
    active: import("vue").Ref<boolean, boolean>;
    currentIndex: import("vue").Ref<number, number>;
    current: import("vue").ComputedRef<GuideStep>;
    steps: GuideStep[];
    start: (force?: boolean) => void;
    next: () => void;
    prev: () => void;
    finish: () => void;
};
export declare const useStepGuide: typeof useGuide;
export declare const useTourGuide: typeof useGuide;
//# sourceMappingURL=useGuide.d.ts.map