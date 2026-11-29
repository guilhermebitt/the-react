import { HealthComponent } from "./stats/";
import { EnemyTag, PlayerTag } from "./tags";

export type ComponentKind = keyof ComponentMap;

export type ComponentMap = {
    health: HealthComponent;
    player: PlayerTag;
    enemy: EnemyTag;
}