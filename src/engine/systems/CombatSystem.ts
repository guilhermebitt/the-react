import { GameState } from "@/engine/core/types";
import { EventBus } from "@/engine/events/EventBus";
import { GameObject, ObjectID } from "@/engine/core/go-c";
import { createEnemy } from "@/engine/factories/createEntity";

export class CombatSystem {
    constructor(private events: EventBus) {}
    resolveAttack(state: GameState, attackerId: string, targetId: string): void {
        console.log(`Resolving attack from ${attackerId} to ${targetId}`);
    }

    spawnEnemy(state: GameState, enemyKey: string): ObjectID {
        const enemyObject = createEnemy(state, enemyKey);

        // Adding the object to the game world
        state.world.spawn(enemyObject);

        // Adding the enemy to the entities map
        state.entities.set(enemyObject.id, enemyObject);

        return enemyObject.id;
    }
}