import { EventBus } from "@/engine/events/EventBus";
import { GameState } from "@/engine/core/types";

export type LogMessage = {
    text: string,  color?: string, tag?: string, className?: string
}

export class GameLogSystem {
    constructor(private events: EventBus) {}

    write(state: GameState, message: LogMessage): void {
        const text = message.text || "";
        const color = message.color || "white";
        const tag = message.tag || "p";
        const className = message.className || "default-msg";

        const formatedMsg = `<${tag} className="${className}" style="color:${color}">${text}</${tag}>`;

        state.gameLog.push(formatedMsg);
        this.events.emit({ type: "gameLogUpdated", text });

        console.log(`GameLog: ${state.gameLog}`);
    }
}