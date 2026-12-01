import { SaveId, Saves } from "@/engine/systems/SaveSystem";
import { ValidationResult } from "../validate";
import { Action } from "../types";

export function validateCreateSave(state: any, action: Extract<Action, { type: "createSave" }>): ValidationResult {
    // Verifying if there is already a save with the same saveId
    const saves = JSON.parse(localStorage.getItem("saves") || "{}") as Saves;

    if (saves[action.saveId] !== null) {
        return { valid: false, message: "A save with this ID already exists." };
    }

    return { valid: true };
}