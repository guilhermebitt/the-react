import { GameEvent } from "@/engine/events/types";

export class AnimationQueue {
    private queue: GameEvent[] = [];
    private running = false;
    constructor(private play: (e: GameEvent) => Promise<void>) { }

    push(e: GameEvent) { this.queue.push(e); this.run(); }
    private async run() {
        if (this.running) return;
        this.running = true;
        while (this.queue.length) await this.play(this.queue.shift()!);
        this.running = false;
    }
}