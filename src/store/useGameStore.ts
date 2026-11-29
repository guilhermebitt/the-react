import { Action } from "@/engine/actions/types";
import { GameEngine } from "@/engine/GameEngine";
import { create } from "zustand";

type GameStore = {
    engine: GameEngine;
    dispatch: (a: Action) => void;
}

const SEED = 123456789; // TODO: make this configurable

export const useGameStore = create<GameStore>((set, get) => ({
  engine: new GameEngine(123456789),
  dispatch: (a) => {
    get().engine.dispatch(a);
  },
}));