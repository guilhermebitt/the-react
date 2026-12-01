import { GameState } from "../core/types";

export type DifficultyLevel = "easy" | "normal" | "hard";

export type DifficultyModifiers = {
    enemyHealth: number;
    enemyDamage: number;
    enemyDefense: number;
    enemyAccuracy: number;
    enemyEvasion: number;
    enemyLevelModifier: number;
    experienceReward: number;
    dropChance: number;
};

export const DIFFICULTY_MODIFIERS: Record<DifficultyLevel, DifficultyModifiers> = {
    easy: {
        enemyHealth: 0.8,
        enemyDamage: 0.8,
        enemyDefense: 0.8,
        enemyAccuracy: 0.8,
        enemyEvasion: 0.8,
        enemyLevelModifier: -1,
        experienceReward: 1.2,
        dropChance: 1.2
    },
    normal: {
        enemyHealth: 1.0,
        enemyDamage: 1.0,
        enemyDefense: 1.0,
        enemyAccuracy: 1.0,
        enemyEvasion: 1.0,
        enemyLevelModifier: 0,
        experienceReward: 1.0,
        dropChance: 1.0
    },
    hard: {
        enemyHealth: 1.2,
        enemyDamage: 1.2,
        enemyDefense: 1.2,
        enemyAccuracy: 1.2,
        enemyEvasion: 1.2,
        enemyLevelModifier: 1,
        experienceReward: 0.8,
        dropChance: 0.8
    }
}

export function getDifficulty(state: GameState): DifficultyModifiers {
    return DIFFICULTY_MODIFIERS[state.difficulty];
}