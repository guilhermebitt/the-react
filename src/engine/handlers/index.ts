import { Action } from "@/engine/actions/types";
import { attackHandler } from "./combat/attackHandler";
import { ActionHandler, HandlerMap } from "./types";

export const handlers: HandlerMap = {
  attack: attackHandler,
};

export function getActionHandler<T extends Action["type"]>(
  type: T
): ActionHandler<T> | undefined {
  return handlers[type] as ActionHandler<T> | undefined;
}
