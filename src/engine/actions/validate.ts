import { GameState } from "@/engine/core/types";
import { Action } from "./types";
import {
  validateCreateSave,
  validateCreateSaveSlots,
  validateDeleteSave,
  validateGetAllSaves,
  validateGetSave,
  validateLoadSave,
  ValidationResult,
  ValidatorMap,
} from "./validators";

const validators: ValidatorMap = {
  debug: () => ({ valid: true }),
  createSave: validateCreateSave,
  createSaveSlots: validateCreateSaveSlots,
  loadSave: validateLoadSave,
  deleteSave: validateDeleteSave,
  getSave: validateGetSave,
  getAllSaves: validateGetAllSaves,
};

export function validate<T extends Action["type"]>(action: Extract<Action, { type: T }>, state: GameState | null): ValidationResult {
  return validators[action.type](action, state);
}