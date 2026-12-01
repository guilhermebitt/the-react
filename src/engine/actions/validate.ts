import { GameState } from "@/engine/core/types";
import { Action } from "./types";
import { validateAttack, validateSpawnEnemy } from "./validators/combat";
import { validateSpawnPlayer } from "./validators/game";
import { validateCreateSave } from "./validators/save";

export interface ValidationResult {
  valid: boolean;
  message?: string;
}

export type ActionValidator<T extends Action["type"]> = (
  state: GameState,
  action: Extract<Action, { type: T }>
) => ValidationResult;

type ValidatorMap = { [K in Action["type"]]?: ActionValidator<K> }

const validators: ValidatorMap = {
  debug: (state, action) => ({ valid: true }),
  createSave: validateCreateSave,
  attack: validateAttack,
  spawnEnemy: validateSpawnEnemy,
  spawnPlayer: validateSpawnPlayer,
}

export function validate(
  state: GameState,
  action: Action
): ValidationResult {
  const validator = validators[action.type];

  if (!validator) {
    return { valid: false, message: `No validator for action type ${action.type}` };
  }

  return (validator as ActionValidator<typeof action.type>)(state, action);
}