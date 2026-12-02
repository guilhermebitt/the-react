import { ObjectID } from "@/engine/core/go-c";
import { SaveId } from "@/engine/systems/SaveSystem";
import { GameState } from "../core/types";
import { ValidationResult } from "../actions/validators";

// combat events
export type CombatEvent =
    | { type: "entitySpawned", entityId: ObjectID }
    | { type: "enemySpawned", enemyId: ObjectID }
    | { type: "healthChanged", entityId: ObjectID }
    | { type: "manaChanged", entityId: ObjectID }
    | { type: "attackResolved", attackerId: ObjectID, targetId: ObjectID, hit: boolean, damage: number, critical: boolean }
    | { type: "damageDealt", attackerId: ObjectID, targetId: ObjectID, damage: number, critical: boolean }
    | { type: "entityDied", entityId: ObjectID }

export type DebugEvent =
    | { type: "debug", message: string }

export type SaveEvent =
    | { type: "saveCreated", saveId: SaveId }
    | { type: "saveLoaded", saveId: SaveId }
    | { type: "saveDeleted", saveId: SaveId }
    | { type: "saveLoadFailed", reason: string }
    | { type: "saveSlotsCreated" }

export type GameEvent =
    | { type: "actionRejected", reason: ValidationResult }
    | { type: "playerSpawned", playerID: ObjectID }
    | { type: "gameLogUpdated", text: string }
    | { type: "stateStarted", state: GameState }
    | DebugEvent
    | CombatEvent
    | SaveEvent