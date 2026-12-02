// Base class for a component in a GO-C architecture.

import { ComponentMap, ComponentKind } from "@/engine/components";

// Components are used to add functionality to entities in the game engine.
export abstract class Component<K extends ComponentKind> {
    // Garanting that all component can access the gameObject they are attached to.
    protected gameObject!: GameObject<K>;

    attach(gameObject: GameObject<K>): void {
        this.gameObject = gameObject;
    }
}

export class GameObject<K extends ComponentKind = never> {
    private components = new Map<ComponentKind, ComponentMap[keyof ComponentMap]>();
    
    constructor(public id: string) { }

    add<T extends K>(component: ComponentMap[T]): this {
        const key = component.kind as ComponentKind;
        this.components.set(key, component);
        component.attach(this);
        return this;
    }

    get<T extends K>(key: T): ComponentMap[T] | undefined {
        return this.components.get(key) as ComponentMap[T] | undefined;
    }
}

export type ObjectID = string;
export class World {
    private objects = new Map<ObjectID, GameObject<any>>();
    private pendingRemovals = new Set<ObjectID>();

    constructor(worldData?: WorldData) {
        if (worldData) {
            this.objects = new Map(Object.entries(worldData.objects).map(([id, go]) => [id, go as GameObject<any>]));
            this.pendingRemovals = new Set(Object.keys(worldData.pendingRemovals));
        }
    }

    spawn<K extends ComponentKind>(go: GameObject<K>): GameObject<K> {
        this.objects.set(go.id, go);
        return go;
    }

    get<K extends ComponentKind>(id: ObjectID): GameObject<K> | undefined { return this.objects.get(id); }
    getAll<K extends ComponentKind>(): GameObject<K>[] { return Array.from(this.objects.values()); }

    destroy(id: ObjectID): void { this.pendingRemovals.add(id); }

    flush(): void {
        for (const id of this.pendingRemovals) this.objects.delete(id)
        this.pendingRemovals.clear();
    }

    // Query the world for all game objects that have a specific component type.
    query<K extends ComponentKind>(componentName: K): GameObject<K>[] {
        const result: GameObject<K>[] = [];
        for (const go of this.objects.values()) {
            if (go.get(componentName) !== undefined) {
                result.push(go);
            }
        }
        return result;
    }

}

export type WorldData = {
    objects: { [id: ObjectID]: GameObject };
    pendingRemovals: { [id: ObjectID]: true };
};