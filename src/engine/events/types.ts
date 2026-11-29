import { ObjectID } from "@/engine/core/go-c";
import { ValidationResult } from "@/engine/actions/validate";

// combat events
export type CombatEvent =
    | { type: "entitySpawned", entityId: ObjectID };

export type GameEvent =
    | { type: "actionRejected", reason: ValidationResult }
    | CombatEvent