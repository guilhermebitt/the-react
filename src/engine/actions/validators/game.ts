import { GameState } from "@/engine/core/types";
import { ValidationResult } from "../validate";

export function validateSpawnPlayer(state: GameState): ValidationResult {
    if (state.entities.has("player")) return { valid: false, message: "Player already exists" };
    
    return { valid: true };
}