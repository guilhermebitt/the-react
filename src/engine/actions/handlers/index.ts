import { Action } from "@/engine/actions/types";
import { GameState } from "@/engine/core/types";
import { EventBus } from "@/engine/events/EventBus";
import { Systems } from "@/engine/systems";

export * from "./save";


export type HandlerResultMap = {
  debug: { success: boolean } | null;
  createSave: ReturnType<Systems["save"]["createSave"]> | null;
  createSaveSlots: ReturnType<Systems["save"]["createSaveSlots"]> | null;
  loadSave: ReturnType<Systems["save"]["loadSave"]>;
  getSave: ReturnType<Systems["save"]["getSave"]>;
  getAllSaves: ReturnType<Systems["save"]["getAllSaves"]>;
};

export type HandlerResult<T extends Action["type"]> = HandlerResultMap[T];

export type ActionHandlerContext = {
  state: GameState | null;
  setState: (newState: GameState | null) => void;
  events: EventBus;
  systems: Systems;
};

export type ActionHandler<T extends Action["type"]> = (
  context: ActionHandlerContext,
  action: Extract<Action, { type: T }>
) => HandlerResult<T>;

export type HandlerMap = {
  [K in Action["type"]]: ActionHandler<K>;
};
