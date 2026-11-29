import { EventBus } from "@/engine/events/EventBus";
import { GameState } from "@/engine/core/types";
import { Action } from "@/engine/actions/types";
import { validate } from "@/engine/actions/validate";
import { createRng } from "@/engine/rules/rng";
import { CombatSystem } from "@/engine/systems/CombatSystem";
import { GameSystem } from "@/engine/systems/GameSystem";

export type DispatchResult = {
  success: boolean;
  [key: string]: any;
};

export class GameEngine {
  readonly events = new EventBus();
  readonly state: GameState;
  readonly systems = new Map<string, CombatSystem | GameSystem>()
  /* private turns: TurnSystem; */

  constructor(seed: number) {
    this.state = new GameState(createRng(seed).rng);

    this.systems.set("combat", new CombatSystem(this.events));
    this.systems.set("game", new GameSystem(this.events));
  }

  dispatch(action: Action): DispatchResult {
    const result = validate(this.state, action);

    if (!result.valid) {
      console.warn(`Invalid action: ${result.message}`);
      this.events.emit({ type: "actionRejected", reason: result });
      return { success: false };
    }

    const combat = this.systems.get("combat") as CombatSystem;
    const game = this.systems.get("game") as GameSystem;
    if (!combat || !game) { console.error("System not found"); return { success: false }; }

    // OBS: A System should be responsible for handling the action, not the engine directly. The engine just validates and dispatches it to the appropriate system.
    // Also, the System should not be able to see other systems, only the GameState and the EventBus. The GameState should be the single source of truth for the game world.
    // For mult-system interactions, prefer creating a handler to the action
    switch (action.type) {
      case "attack": return { success: true, _: combat.resolveAttack(this.state, action.attackerId, action.targetId) }; // Need implementation of resolveAttack method
      case "spawnEnemy": return { success: true, enemyId: combat.spawnEnemy(this.state, action.enemyKey) };
      case "spawnPlayer": return { success: true, playerId: game.spawnPlayer(this.state) };
      default: console.warn(`No system to handle action type ${(action as Action)?.type}`); return { success: false };
    }

    return { success: true };
  }
}