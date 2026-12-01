import { GameState } from "@/engine/core/types";
import { EventBus } from "@/engine/events/EventBus";
import { createPlayer } from "@/engine/factories/createEntity";
import { ObjectID } from "../core/go-c";

// System responsible for handling game-related actions, such as spawning the player.
export class GameSystem {
    constructor(private events: EventBus) { }

    spawnPlayer(state: GameState): ObjectID {
        const playerObject = createPlayer();

        // Adding the object to the game world
        state.world.spawn(playerObject);

        // Emitting an event that a player has been spawned
        this.events.emit({ type: "playerSpawned", playerID: playerObject.id });

        return playerObject.id;
    }

    
}