import { ObjectID } from "@/engine/core/go-c";

import enemiesJson from "@/engine/data/enemies.json";

// game actions (general)
export type GameAction = 
  | { type: "spawnPlayer" };

// combat actions
export type CombatAction = 
  | { type: "attack"; attackerId: ObjectID; targetId: ObjectID }
  | { type: "spawnEnemy"; enemyKey: Exclude<keyof typeof enemiesJson, "commonProperties">; };

export type Action =
  | GameAction
  | CombatAction
  