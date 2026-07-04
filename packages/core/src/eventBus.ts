import { getCurrentScope, onScopeDispose } from "vue";

export type EventMap = Record<string, unknown>;
export type EventHandler<T> = (payload: T) => void;

export type EventBus<Events extends EventMap = EventMap> = {
  on<K extends keyof Events & string>(event: K, handler: EventHandler<Events[K]>): () => void;
  once<K extends keyof Events & string>(event: K, handler: EventHandler<Events[K]>): () => void;
  off<K extends keyof Events & string>(event: K, handler: EventHandler<Events[K]>): void;
  emit<K extends keyof Events & string>(event: K, payload: Events[K]): void;
  clear(): void;
};

export function createEventBus<Events extends EventMap = EventMap>(): EventBus<Events> {
  const listeners = new Map<keyof Events & string, Set<EventHandler<Events[keyof Events]>>>();

  const on: EventBus<Events>["on"] = (event, handler) => {
    const bucket = listeners.get(event) ?? new Set();
    bucket.add(handler as EventHandler<Events[keyof Events]>);
    listeners.set(event, bucket);

    const stop = () => off(event, handler);
    if (getCurrentScope()) {
      onScopeDispose(stop);
    }
    return stop;
  };

  const once: EventBus<Events>["once"] = (event, handler) => {
    const wrapped = ((payload: Events[typeof event]) => {
      off(event, wrapped as EventHandler<Events[typeof event]>);
      handler(payload);
    }) as EventHandler<Events[typeof event]>;
    return on(event, wrapped);
  };

  const off: EventBus<Events>["off"] = (event, handler) => {
    listeners.get(event)?.delete(handler as EventHandler<Events[keyof Events]>);
  };

  const emit: EventBus<Events>["emit"] = (event, payload) => {
    listeners.get(event)?.forEach((handler) => handler(payload as Events[keyof Events]));
  };

  return {
    on,
    once,
    off,
    emit,
    clear: () => listeners.clear()
  };
}

const defaultBus = createEventBus();

export function useEventBus<Events extends EventMap = EventMap>() {
  return defaultBus as EventBus<Events>;
}
