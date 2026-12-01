import { DifficultyLevel } from "@/engine/rules/difficulty";
import { ObjectID, World } from "@/engine/core/go-c";

export type GamePhase = "playerTurn" | "enemyTurn" | "gameOver";

export const PLAYER_ID: ObjectID = "player";

export class GameState {
    world: World = new World();
    phase: GamePhase = "playerTurn";
    entityCount: Map<string, number> = new Map();
    difficulty: DifficultyLevel = "normal";

    map: string | null = null;
    section: number | null = null;

    gameLog: string[] = [];

    seed: number;
    rng: number;

    saveLoadedAt: number | null = null;

    constructor(rng: number) {
        this.seed = rng;
        this.rng = rng;
    }
}
