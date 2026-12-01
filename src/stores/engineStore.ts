import { Action } from "@/engine/actions/types";
import { GameEngine } from "@/engine/GameEngine";
import { create } from "zustand";

export type EngineStore = {
    engine: GameEngine;
    dispatch: (a: Action) => void;
}

const SEED = 123456789; // TODO: make this configurable
const engine = new GameEngine(SEED);

export const useEngineStore = create<EngineStore>((set, get) => ({
    engine,

    dispatch: (action) => {
        get().engine.dispatch(action);
    }
}))