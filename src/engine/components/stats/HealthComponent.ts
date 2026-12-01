import { Component } from "@/engine/core/go-c";

export type HealthStat = {
    current: number;
    max: number;
}

export class HealthComponent extends Component<"health"> {
    readonly kind = "health" as const;
    private health: HealthStat;

    constructor(health: number) {
        super();
        if (health <= 0) throw new Error("Health must be greater than zero");
        this.health = { current: health, max: health };
    }

    get(): HealthStat {
        return this.health;
    }

    set(health: HealthStat): void {
        this.health = health;
    }

    reduce(amount: number): number {
        if (amount < 0) throw new Error("Amount to reduce cannot be negative");
        return this.health.current = Math.max(0, this.health.current - amount);
    }

    increase(amount: number): number {
        if (amount < 0) throw new Error("Amount to increase cannot be negative");
        return this.health.current = Math.min(this.health.max, this.health.current + amount);
    }
}
