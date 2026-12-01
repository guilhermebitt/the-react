import { GameState } from "@/engine/core/types";
import { EventBus } from "@/engine/events/EventBus";
import { GameObject, ObjectID } from "@/engine/core/go-c";
import { createEnemy } from "@/engine/factories/createEntity";
import { HealthComponent } from "@/engine/components/stats";
import { resolveDamage } from "@/engine/rules/damage";

export type AttackResult = {
    hit: boolean;
    damage: number;
    realDamage: number;
    critical: boolean;
    damageReduction: number;
    targetId: ObjectID;
    attackerId: ObjectID;
    targetKilled: boolean;
};

export class CombatSystem {
    constructor(private events: EventBus) {}

    resolveAttack(state: GameState, attackerId: ObjectID, targetId: ObjectID): AttackResult {
        const attacker = state.world.get(attackerId);
        const target = state.world.get(targetId);

        console.log(`Resolving attack from ${attackerId} to ${targetId}`);

        if (!attacker || !target) {
            return {
                hit: false,
                damage: 0,
                realDamage: 0,
                critical: false,
                damageReduction: 0,
                targetId,
                attackerId,
                targetKilled: false,
            };
        }

        const result = resolveDamage(state, attackerId, targetId);

        this.events.emit({
            type: "attackResolved",
            attackerId,
            targetId,
            hit: result.hit,
            damage: result.realDamage,
            critical: result.critical,
        });

        if (!result.hit) {
            return {
                ...result,
                targetId,
                attackerId,
                targetKilled: false,
            };
        }

        const health = target.get("health") as HealthComponent | undefined;
        if (!health) {
            return {
                ...result,
                targetId,
                attackerId,
                targetKilled: false,
            };
        }

        health.reduce(result.realDamage);

        this.events.emit({
            type: "damageDealt",
            attackerId,
            targetId,
            damage: result.realDamage,
            critical: result.critical,
        });
        this.events.emit({
            type: "healthChanged",
            entityId: targetId,
        });

        const targetKilled = health.get().current === 0;
        if (targetKilled) {
            this.events.emit({
                type: "entityDied",
                entityId: targetId,
            });
            state.world.destroy(targetId);
            state.world.flush();
        }

        return {
            ...result,
            targetId,
            attackerId,
            targetKilled,
        };
    }

    spawnEnemy(state: GameState, enemyKey: string): ObjectID {
        const enemyObject = createEnemy(state, enemyKey);

        // Adding the object to the game world
        state.world.spawn(enemyObject);

        // Emitting an event that an enemy has been spawned
        this.events.emit({ type: "enemySpawned", enemyId: enemyObject.id });

        return enemyObject.id;
    }
}