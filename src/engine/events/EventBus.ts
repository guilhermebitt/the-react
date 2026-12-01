import { GameEvent } from "@/engine/events/types";

export type Handler<T extends GameEvent["type"]> = (e: Extract<GameEvent, { type: T }>) => void;

export class EventBus {
  private handlers = new Map<string, Set<Function>>();
  private allHandlers = new Set<(event: GameEvent) => void>();

  on<T extends GameEvent["type"]>(type: T, h: Handler<T>) {
    if (!this.handlers.has(type)) this.handlers.set(type, new Set());
    this.handlers.get(type)!.add(h);
    return () => this.off(type, h); // returns the "unsubscribe" function
  }
  onAny(handler: (event: GameEvent) => void) {
    this.allHandlers.add(handler);
    return () => this.allHandlers.delete(handler);
  }

  off<T extends GameEvent["type"]>(type: T, h: Handler<T>) {
    this.handlers.get(type)?.delete(h);
  }
  offAny(h: (e: GameEvent) => void): void { this.allHandlers.delete(h); }

  emit(e: GameEvent) {
    this.handlers.get(e.type)?.forEach(h => h(e));
    this.allHandlers.forEach(h => h(e));
  }
}