import { useGameStore } from "@/store/useGameStore";
import { AnimationQueue } from "../animation/AnimationQueue";
import { useEffect } from "react";

export function useGameEvents(queue: AnimationQueue) {
    const engine = useGameStore(s => s.engine);
    useEffect(() => {
        const handler = (e: any) => queue.push(e);
        engine.events.onAny(handler);
        return () => engine.events.offAny(handler);
    }, [engine, queue]);
}