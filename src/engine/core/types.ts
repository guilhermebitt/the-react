import { DifficultyLevel } from "@/engine/rules/difficulty";
import { ObjectID, World, WorldData } from "@/engine/core/go-c";
import { DataOnly } from "../systems";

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

    timePlayed: number = 0;

    constructor(rng: number, data?: GameStateData) {
        this.seed = rng;
        this.rng = rng;

        if (!data) return;

        this.world = new World(data.world);  // This NEED to be new World(worldData)!
        this.phase = data.phase;
        this.entityCount = new Map(Object.entries(data.entityCount));
        this.difficulty = data.difficulty;

        this.map = data.map;
        this.section = data.section;

        this.gameLog = [...data.gameLog];

        this.timePlayed = data.timePlayed;

        // Initialize the timePlayed incrementer
        setInterval(() => this.incrementTimePlayed(), 1000);
    }

    private incrementTimePlayed() {
        this.timePlayed++;
    }
}

// Serializable representation of the GameState for saving/loading purposes.
export type GameStateData = {
    world: WorldData;
    phase: GamePhase;
    entityCount: { [key: string]: number };
    difficulty: DifficultyLevel;
    map: string | null;
    section: number | null;
    gameLog: string[];
    seed: number;
    rng: number;
    timePlayed: number;
}