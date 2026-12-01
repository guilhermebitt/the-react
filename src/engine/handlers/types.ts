import { Action } from "@/engine/actions/types";
import { GameState } from "@/engine/core/types";
import { EventBus } from "@/engine/events/EventBus";
import { Systems } from "../GameEngine";

export type HandlerResult = {
  success: boolean;
  [key: string]: unknown;
};

export type ActionHandlerContext = {
  state: GameState;
  events: EventBus;
  systems: Systems;
};

export type ActionHandler<T extends Action["type"]> = (
  context: ActionHandlerContext,
  action: Extract<Action, { type: T }>
) => HandlerResult;

export type HandlerMap = {
  [K in Action["type"]]?: ActionHandler<K>;
};
