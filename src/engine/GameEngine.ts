import { EventBus } from "@/engine/events/EventBus";
import { GameState } from "@/engine/core/types";
import { Action } from "@/engine/actions/types";
import { validate } from "@/engine/actions/validate";
import { ActionHandlerContext, HandlerResult } from "@/engine/actions/handlers";
import { CombatSystem, GameLogSystem, GameSystem, SaveSystem, Systems } from "./systems";
import { handle } from "./actions/handle";

// Returns the HandlerResult of the action
export type DispatchResult<T extends Action["type"]> = HandlerResult<T>;

// state is nullable, what will define the state will be the save system, 
// which will load the state from a save file or create a new one if none exists.
export class GameEngine {
  state: GameState | null = null;
  readonly events = new EventBus();
  readonly systems: Systems = {
    combat: new CombatSystem(this.events),
    game: new GameSystem(this.events),
    log: new GameLogSystem(this.events),
    save: new SaveSystem(this.events),
  };

  dispatch<T extends Action["type"]>(action: Extract<Action, { type: T }>): DispatchResult<T> | null {
    // Validating the action before processing it.
    const result = validate(action, this.state);

    if (!result.valid) {
      console.warn(`Invalid action: ${result.message}`);
      this.events.emit({ type: "actionRejected", reason: result });
      return null;
    }

    // Handling the action by dispatching it to the appropriate system or handler.
    const context: ActionHandlerContext = {
      state: this.state,
      setState: (newState: GameState | null) => { this.state = newState; },
      events: this.events,
      systems: this.systems,
    };

    const handler = handle(action.type);
    if (handler) {
      return handler(context, action);
    }

    return null;
  }
}
