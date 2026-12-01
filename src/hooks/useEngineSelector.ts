import { useCallback, useSyncExternalStore, useRef } from "react";

import { useEngineStore } from "@/stores/";
import { GameState } from "@/engine/core/types";

type Selector<T> = (state: GameState) => T;
type EqualityFn<T> = (a: T, b: T) => boolean;

export function shallowEqual<T>(a: T, b: T): boolean {
    if (Object.is(a, b)) return true;

    if (
        a === null ||
        b === null ||
        typeof a !== "object" ||
        typeof b !== "object"
    ) {
        return false;
    }

    const keysA = Object.keys(a);
    const keysB = Object.keys(b);

    if (keysA.length !== keysB.length) return false;

    return keysA.every(key =>
        Object.is(
            (a as Record<string, unknown>)[key],
            (b as Record<string, unknown>)[key]
        )
    );
}

export function useEngineSelector<T>(
    selector: Selector<T>,
    isEqual: EqualityFn<T> = Object.is
): T {
    const engine = useEngineStore(state => state.engine);

    // Cache do último resultado selecionado
    const cache = useRef<{ value: T } | null>(null);

    const getSnapshot = useCallback(() => {
        const next = selector(engine.state);

        if (
            cache.current === null ||
            !isEqual(cache.current.value, next)
        ) {
            cache.current = { value: next };
        }

        return cache.current.value;
    }, [engine, selector, isEqual]);

    const subscribe = useCallback((notify: () => void) => {
        let previous = getSnapshot();

        return engine.events.onAny(() => {
            const next = selector(engine.state);

            if (!isEqual(previous, next)) {
                previous = next;
                cache.current = { value: next };

                notify();
            }
        });
    }, [engine, selector, isEqual, getSnapshot]);

    return useSyncExternalStore(
        subscribe,
        getSnapshot,
        getSnapshot
    );
}