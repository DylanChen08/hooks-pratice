import { computed, ref } from "vue";
import { createLocalStorageCache } from "@enterprise-hooks/cache";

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

const cache = typeof window !== "undefined" ? createLocalStorageCache("guide") : undefined;

export function useGuide(options: GuideOptions) {
  const active = ref(options.force || !cache?.get<boolean>(options.id));
  const currentIndex = ref(0);
  const current = computed(() => options.steps[currentIndex.value]);

  function next() {
    if (currentIndex.value < options.steps.length - 1) {
      currentIndex.value += 1;
    } else {
      finish();
    }
  }

  function prev() {
    currentIndex.value = Math.max(0, currentIndex.value - 1);
  }

  function start(force = false) {
    if (force || options.force || !cache?.get<boolean>(options.id)) active.value = true;
  }

  function finish() {
    active.value = false;
    cache?.set(options.id, true);
  }

  return { active, currentIndex, current, steps: options.steps, start, next, prev, finish };
}

export const useStepGuide = useGuide;
export const useTourGuide = useGuide;
