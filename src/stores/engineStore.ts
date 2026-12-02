import { Action } from "@/engine/actions/types";
import { DispatchResult, GameEngine } from "@/engine/GameEngine";
import { create } from "zustand";

export type EngineStore = {
    engine: GameEngine;
    dispatch: <T extends Action["type"]>(action: Extract<Action, { type: T }>) => DispatchResult<T>;
}

const engine = new GameEngine();

export const useEngineStore = create<EngineStore>((set, get) => ({
    engine,

    dispatch: (action) => get().engine.dispatch(action),
}))