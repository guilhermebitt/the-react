import { GameObject } from "@/engine/core/go-c";
import { GameState, PLAYER_ID } from "@/engine/core/types";
import { EnemyTag, PlayerTag } from "../components/tags";
import { HealthComponent } from "../components/stats";
import enemyData from "@/engine/data/enemies.json";
import { getDifficulty } from "../rules/difficulty";

export type PlayerComponents = "player" | "health";
export type EnemyComponents = "enemy" | "health";

export function createPlayer(): GameObject<PlayerComponents> {
    const player = new GameObject<PlayerComponents>(PLAYER_ID)
        .add(new PlayerTag())
        .add(new HealthComponent(10))

    return player;
}

export function createEnemy(state: GameState, enemyKey: string): GameObject<EnemyComponents> {
    // Create a unique ID for the enemy based on its name and a accumulated count of enemies
    const count = state.entityCount.get(enemyKey) || 0;
    const id = `${enemyKey}-${count + 1}`;
    state.entityCount.set(enemyKey, count + 1);

    const enemyInfo = enemyData[enemyKey as keyof typeof enemyData];
    if (!("stats" in enemyInfo)) throw new Error(`Enemy data for "${enemyKey}" does not contain stats`);

    const enemy = new GameObject<EnemyComponents>(id)
        .add(new EnemyTag())
        .add(new HealthComponent(Math.round(enemyInfo.stats.health * getDifficulty(state).enemyHealth)));

    return enemy;
}