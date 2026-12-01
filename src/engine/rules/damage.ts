import enemiesJson from "@/engine/data/enemies.json";
import { ObjectID } from "@/engine/core/go-c";
import { GameState } from "@/engine/core/types";
import { getDifficulty } from "./difficulty";
import { random } from "./rng";

export type CombatStats = {
  minAttack: number;
  maxAttack: number;
  crit: number;
  critChance: number;
  accuracy: number;
  minDefense: number;
  maxDefense: number;
  evasion: number;
};

const PLAYER_COMBAT_STATS: CombatStats = {
  minAttack: 4,
  maxAttack: 10,
  crit: 2,
  critChance: 10,
  accuracy: 100,
  minDefense: 2,
  maxDefense: 5,
  evasion: 10,
};

function randomInt(state: GameState, min: number, max: number): number {
  if (max <= min) return min;
  return Math.floor(random(state) * (max - min + 1)) + min;
}

export function getCombatStats(state: GameState, entityId: ObjectID): CombatStats | null {
  if (entityId === "player") return { ...PLAYER_COMBAT_STATS };

  for (const enemyKey of Object.keys(enemiesJson)) {
    if (enemyKey === "commonProperties") continue;
    if (!entityId.startsWith(`${enemyKey}-`)) continue;

    const enemy = enemiesJson[enemyKey as keyof typeof enemiesJson];
    if (!("stats" in enemy)) continue;

    const modifiers = getDifficulty(state);

    return {
      minAttack: enemy.stats.attack.min,
      maxAttack: enemy.stats.attack.max * modifiers.enemyDamage,
      crit: enemy.stats.attack.crit,
      critChance: enemy.stats.attack.critChance,
      accuracy: enemy.stats.attack.accuracy * modifiers.enemyAccuracy,
      minDefense: enemy.stats.defense.min * modifiers.enemyDefense,
      maxDefense: enemy.stats.defense.max * modifiers.enemyDefense,
      evasion: enemy.stats.defense.evasion * modifiers.enemyEvasion,
    };
  }

  return null;
}

export type DamageResult = {
  hit: boolean;
  damage: number;
  realDamage: number;
  critical: boolean;
  damageReduction: number;
};

export function resolveDamage(
  state: GameState,
  attackerId: ObjectID,
  targetId: ObjectID
): DamageResult {
  const attacker = getCombatStats(state, attackerId);
  const target = getCombatStats(state, targetId);

  if (!attacker || !target) {
    return {
      hit: false,
      damage: 0,
      realDamage: 0,
      critical: false,
      damageReduction: 0,
    };
  }

  const hitChance = Math.min(100, Math.max(0, attacker.accuracy - target.evasion));
  const hitRoll = Math.floor(random(state) * 101);

  if (hitRoll > hitChance) {
    return {
      hit: false,
      damage: 0,
      realDamage: 0,
      critical: false,
      damageReduction: 0,
    };
  }

  const critRoll = Math.floor(random(state) * 101);
  const critical = critRoll <= attacker.critChance;
  const baseDamage = randomInt(state, attacker.minAttack, Math.floor(attacker.maxAttack));
  const damage = baseDamage * (critical ? attacker.crit : 1);

  const damageReduction = randomInt(
    state,
    Math.floor(target.minDefense),
    Math.floor(target.maxDefense)
  );
  const maxReduction = Math.round(damage / 2 - 0.01);
  const realDamageReduction = Math.min(damageReduction, maxReduction);
  const realDamage = Math.max(1, damage - realDamageReduction);

  return {
    hit: true,
    damage,
    realDamage,
    critical,
    damageReduction: realDamageReduction,
  };
}
