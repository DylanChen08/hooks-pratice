import { watch, type WatchSource } from "vue";

export function useDebounceEffect<T>(
  source: WatchSource<T>,
  effect: (value: T) => void,
  delay = 300
) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return watch(source, (value) => {
    clearTimeout(timer);
    timer = setTimeout(() => effect(value), delay);
  });
}

export function useThrottleEffect<T>(
  source: WatchSource<T>,
  effect: (value: T) => void,
  delay = 300
) {
  let last = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  return watch(source, (value) => {
    const now = Date.now();
    const remaining = delay - (now - last);
    clearTimeout(timer);
    if (remaining <= 0) {
      last = now;
      effect(value);
      return;
    }
    timer = setTimeout(() => {
      last = Date.now();
      effect(value);
    }, remaining);
  });
}
