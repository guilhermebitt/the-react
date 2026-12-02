import { GameState } from "@/engine/core/types";
import enemiesJson from "@/engine/data/enemies.json";
import { ValidationResult } from ".";
import { CombatAction } from "../types";

export function validateAttack(action: Extract<CombatAction, { type: "attack" }>, state: GameState): ValidationResult {
    const { attackerId, targetId } = action;

    if ( !attackerId || !state.world.get(attackerId)) return { valid: false, message: "Invalid attacker" };
    if ( !targetId || !state.world.get(targetId)) return { valid: false, message: "Invalid target" };
    if (state.phase !== "playerTurn") return { valid: false, message: "Not player's turn" };
    
    return { valid: true };
}

export function validateSpawnEnemy(state: GameState, action: Extract<CombatAction, { type: "spawnEnemy" }>): ValidationResult {
    const { enemyKey } = action;
    if (!enemyKey) return { valid: false, message: "Invalid enemy key" };
    if (!enemiesJson[enemyKey]) return { valid: false, message: "Enemy not found" };

    return { valid: true };
}