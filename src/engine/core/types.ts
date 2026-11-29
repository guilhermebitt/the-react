import { EnemyComponents, PlayerComponents } from "../factories/createEntity";
import { GameObject, ObjectID, World } from "./go-c";

type Player = GameObject<PlayerComponents>;
type Enemy = GameObject<EnemyComponents>;

export type GamePhase = "playerTurn" | "enemyTurn" | "gameOver";

export const PLAYER_ID: ObjectID = "player";

export class GameState {
    world: World = new World();
    phase: GamePhase = "playerTurn";
    entities: Map<ObjectID, Player | Enemy> = new Map();
    entityCount: Map<string, number> = new Map();

    save: number = 0;
    map: string | null = null;
    section: number | null = null;

    terminal: string[] = [];
    log: string[] = [];

    seed: number;
    rng: number;

    constructor(rng: number) {
        this.seed = rng;
        this.rng = rng;
    }
}