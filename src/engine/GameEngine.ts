import { EventBus } from "@/engine/events/EventBus";
import { GameState } from "@/engine/core/types";
import { Action } from "@/engine/actions/types";
import { validate } from "@/engine/actions/validate";
import { createRng } from "@/engine/rules/rng";
import { CombatSystem } from "@/engine/systems/CombatSystem";
import { GameSystem } from "@/engine/systems/GameSystem";
import { getActionHandler } from "@/engine/handlers";
import { ActionHandlerContext } from "@/engine/handlers/types";
import { GameLogSystem } from "./systems/GameLogSystem";

export type DispatchResult = {
  success: boolean;
  [key: string]: any;
};

export type Systems = Map<string, CombatSystem | GameSystem | GameLogSystem>;

// state is nullable, what will define the state will be the save system, 
// which will load the state from a save file or create a new one if none exists.
export class GameEngine {
  state: GameState | null = null;
  readonly events = new EventBus();
  readonly systems: Systems = new Map<string, CombatSystem | GameSystem | GameLogSystem>()
  /* private turns: TurnSystem; */

  constructor() {
    this.systems.set("combat", new CombatSystem(this.events));
    this.systems.set("game", new GameSystem(this.events));
    this.systems.set("log", new GameLogSystem(this.events));
  }

  // The independent game loader will call this function to start the game state, either by loading a save or creating a new one.
  startState(state: GameState) {
    this.state = state;
    this.events.emit({ type: "stateStarted", state });
  }

  dispatch(action: Action): DispatchResult {
    if (!this.state) {
      console.error("Game state is not initialized.");
      return { success: false };
    }

    // Validating the action before dispatching it to the appropriate system or handler.
    const result = validate(this.state, action);

    if (!result.valid) {
      console.warn(`Invalid action: ${result.message}`);
      this.events.emit({ type: "actionRejected", reason: result });
      return { success: false };
    }

    // Handling the action by dispatching it to the appropriate system or handler.
    const context: ActionHandlerContext = {
      state: this.state,
      events: this.events,
      systems: this.systems,
    };

    const handler = getActionHandler(action.type);
    if (handler) {
      return handler(context, action as never);
    }

    return { success: false };
  }
}
