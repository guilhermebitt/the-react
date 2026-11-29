import { GameState } from "@/engine/core/types";
import { ValidationResult } from "../validate";
import { CombatAction } from "../types";
import enemiesJson from "@/engine/data/enemies.json";

export function validateAttack(state: GameState, action: Extract<CombatAction, { type: "attack" }>): ValidationResult {
    const { attackerId, targetId } = action;
    if ( !attackerId || !state.entities.has(attackerId)) return { valid: false, message: "Invalid attacker" };
    if ( !targetId || !state.entities.has(targetId)) return { valid: false, message: "Invalid target" };
    if (state.phase !== "playerTurn") return { valid: false, message: "Not player's turn" };
    
    return { valid: true };
}

export function validateSpawnEnemy(state: GameState, action: Extract<CombatAction, { type: "spawnEnemy" }>): ValidationResult {
    const { enemyKey } = action;
    if (!enemyKey) return { valid: false, message: "Invalid enemy key" };
    if (!enemiesJson[enemyKey]) return { valid: false, message: "Enemy not found" };

    return { valid: true };
}