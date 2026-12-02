import {
  ActionHandler,
  createSaveHandler,
  createSaveSlotsHandler,
  deleteSaveHandler,
  getAllSavesHandler,
  getSaveHandler,
  HandlerMap,
  loadSaveHandler,
} from "./handlers";
import { Action } from "./types";

export const handlers: HandlerMap = {
  debug: (context, action) => ({ success: true }),
  createSave: createSaveHandler,
  createSaveSlots: createSaveSlotsHandler,
  loadSave: loadSaveHandler,
  deleteSave: deleteSaveHandler,
  getSave: getSaveHandler,
  getAllSaves: getAllSavesHandler,
};

export function handle<T extends Action["type"]>(
  type: T
): ActionHandler<T> | undefined {
  return handlers[type] as ActionHandler<T> | undefined;
}