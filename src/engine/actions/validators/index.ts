import { GameState } from "@/engine/core/types";
import { Action } from "../types";

export * from "./combat";
export * from "./game";
export * from "./save";

export interface ValidationResult {
  valid: boolean;
  message?: string;
}

type Validator<T extends Action["type"]> = (action: Extract<Action, { type: T }>, state: GameState | null) => ValidationResult;
export type ValidatorMap = { [K in Action["type"]]: Validator<K> };
