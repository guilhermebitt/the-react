import { SaveAction } from "@/engine/actions/types";
import { ActionHandlerContext, HandlerResult } from ".";

export function createSaveHandler(
  context: ActionHandlerContext,
  action: Extract<SaveAction, { type: "createSave" }>
): HandlerResult<"createSave"> {
  return context.systems.save.createSave(action.saveId);
}

export function createSaveSlotsHandler(
  context: ActionHandlerContext
): HandlerResult<"createSaveSlots"> {
  return context.systems.save.createSaveSlots();
}

export function loadSaveHandler(
  context: ActionHandlerContext,
  action: Extract<SaveAction, { type: "loadSave" }>
): HandlerResult<"loadSave"> {
  const loadSave = context.systems.save.loadSave(action.saveId);
  return context.setState(loadSave), loadSave;  
}

export function deleteSaveHandler(
  context: ActionHandlerContext,
  action: Extract<SaveAction, { type: "deleteSave" }>
): HandlerResult<"deleteSave"> {
  return context.systems.save.deleteSave(action.saveId);
}

export function getSaveHandler(
  context: ActionHandlerContext,
  action: Extract<SaveAction, { type: "getSave" }>
): HandlerResult<"getSave"> {
  return context.systems.save.getSave(action.saveId);
}

export function getAllSavesHandler(
  context: ActionHandlerContext,
  action: Extract<SaveAction, { type: "getAllSaves" }>
): HandlerResult<"getAllSaves"> {
  return context.systems.save.getAllSaves();
} 