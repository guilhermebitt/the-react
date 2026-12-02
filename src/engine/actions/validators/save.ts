import { GameState } from "@/engine/core/types";
import { Action } from "../types";
import { SaveId } from "@/engine/systems";
import { ValidationResult } from ".";

export function validateCreateSave(
    action: Extract<Action, { type: "createSave" }>,
    state: GameState | null
): ValidationResult {
    const storedSaves = localStorage.getItem("saves");

    if (storedSaves === null) {
        return { valid: false, message: "Save slots are not initialized." };
    }

    const saves = JSON.parse(storedSaves) as Partial<Record<SaveId, GameState | null>>;

    if (!(action.saveId in saves)) {
        return { valid: false, message: `Save slot ${action.saveId} does not exist.` };
    }

    if (saves[action.saveId] !== null) {
        return { valid: false, message: `Save slot ${action.saveId} is already occupied.` };
    }

    return { valid: true };
}

export function validateCreateSaveSlots(): ValidationResult {
    if (localStorage.getItem("saves") !== null) {
        return { valid: false, message: "Save slots are already initialized." };
    }

    return { valid: true };
}

export function validateLoadSave(action: Extract<Action, { type: "loadSave" }>, state: GameState | null): ValidationResult {
    if (state) return { valid: false, message: "GameState is already initialized. Cannot load a save while the game is running." };

    const saves = JSON.parse(localStorage.getItem("saves") || "{}");

    if (!saves[action.saveId]) {
        return { valid: false, message: `Save with ID ${action.saveId} does not exist.` };
    }

    return { valid: true };
}

export function validateDeleteSave(action: Extract<Action, { type: "deleteSave" }>, state: GameState | null): ValidationResult {
    const saves = JSON.parse(localStorage.getItem("saves") || "{}");

    if (!saves[action.saveId]) {
        return { valid: false, message: `Save with ID ${action.saveId} does not exist.` };
    }

    return { valid: true };
}

export function validateGetSave(action: Extract<Action, { type: "getSave" }>, state: GameState | null): ValidationResult {
    const saves = JSON.parse(localStorage.getItem("saves") || "{}");

    if (!saves[action.saveId]) {
        return { valid: false, message: `Save with ID ${action.saveId} does not exist.` };
    }

    return { valid: true };
}

export function validateGetAllSaves(action: Extract<Action, { type: "getAllSaves" }>, state: GameState | null): ValidationResult {
    const saves = JSON.parse(localStorage.getItem("saves") || "{}");

    if (Object.keys(saves).length === 0) {
        return { valid: false, message: "No saves found." };
    }

    return { valid: true };
}