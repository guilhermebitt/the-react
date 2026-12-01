// Tag Components are used to add metadata or categorization to entities in the game engine.

import { Component } from "@/engine/core/go-c";

export class PlayerTag extends Component<"player"> {
    constructor(readonly kind = "player" as const) { super(); }
}

export class EnemyTag extends Component<"enemy"> {
    constructor(readonly kind = "enemy" as const) { super(); }
}