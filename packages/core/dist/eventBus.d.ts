export type EventMap = Record<string, unknown>;
export type EventHandler<T> = (payload: T) => void;
export type EventBus<Events extends EventMap = EventMap> = {
    on<K extends keyof Events & string>(event: K, handler: EventHandler<Events[K]>): () => void;
    once<K extends keyof Events & string>(event: K, handler: EventHandler<Events[K]>): () => void;
    off<K extends keyof Events & string>(event: K, handler: EventHandler<Events[K]>): void;
    emit<K extends keyof Events & string>(event: K, payload: Events[K]): void;
    clear(): void;
};
export declare function createEventBus<Events extends EventMap = EventMap>(): EventBus<Events>;
export declare function useEventBus<Events extends EventMap = EventMap>(): EventBus<Events>;
//# sourceMappingURL=eventBus.d.ts.map