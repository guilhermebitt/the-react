import { ObjectID } from "@/engine/core/go-c";

import enemiesJson from "@/engine/data/enemies.json";
import { SaveId } from "../systems";

// Development and debugging actions
export type DebugAction = 
  | { type: "debug"; message: string };

// game actions (general)
export type GameAction = 
  | { type: "spawnPlayer"; };

// save management actions
export type SaveAction = 
  | { type: "createSave"; saveId: SaveId; }
  | { type: "getSave"; saveId: SaveId; }
  | { type: "loadSave"; saveId: SaveId; }
  | { type: "deleteSave"; saveId: SaveId; }
  | { type: "createSaveSlots"; }
  | { type: "getAllSaves"; }

// combat actions
export type CombatAction = 
  | { type: "attack"; attackerId: ObjectID; targetId: ObjectID }
  | { type: "spawnEnemy"; enemyKey: Exclude<keyof typeof enemiesJson, "commonProperties">; }
  | { type: "healthChanged"; entityId: ObjectID }
  | { type: "manaChanged"; entityId: ObjectID }

export type Action = 
  | DebugAction
  | SaveAction
//  | GameAction
//  | CombatAction
