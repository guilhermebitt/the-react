import { EventBus } from "@/engine/events/EventBus";
import { GameState, GameStateData } from "../core/types";

export type SaveId = 0 | 1 | 2;

export type DataOnly<T> = {
  [K in keyof T as T[K] extends (...args: any[]) => any ? never : K]: T[K];
};

export type SaveSlots = Record<SaveId, GameStateData | null>;

export const SEED = 123456789; // TODO: make this configurable

// System responsible for handling save-related actions, such as creating and saving game states.
export class SaveSystem {
    constructor(private events: EventBus) { }

    createSaveSlots(): SaveSlots {
        const saves: SaveSlots = {
            0: null,
            1: null,
            2: null,
        };

        this.events.emit({ type: "saveSlotsCreated" });
        localStorage.setItem("saves", JSON.stringify(saves));
        return saves;
    }

    createSave(saveId: SaveId): GameState {
        // Keep all validation on the validation system, this system is only responsible for saving the state.
        const saves = localStorage.getItem("saves") as string;

        const parsedSaves = JSON.parse(saves) as SaveSlots;

        const newSave = new GameState(SEED);

        parsedSaves[saveId] = JSON.parse(JSON.stringify(newSave)) as GameStateData;
        localStorage.setItem("saves", JSON.stringify(parsedSaves));

        this.events.emit({ type: "saveCreated", saveId: saveId });
        
        return newSave;
    }

    loadSave(saveId: SaveId): GameState | null {
        const saves = localStorage.getItem("saves");
        if (!saves) {
            this.events.emit({ type: "saveLoadFailed", reason: "No saves found" });
            return null
        };

        const parsedSaves = JSON.parse(saves) as SaveSlots;
        const save = parsedSaves[saveId] as GameStateData;

        const loadSave = new GameState(save.rng, save);

        this.events.emit({ type: "saveLoaded", saveId: saveId });
        return loadSave;
    }

    deleteSave(saveId: SaveId): SaveId {
        const saves = localStorage.getItem("saves") as string;

        const parsedSaves = JSON.parse(saves) as Record<SaveId, GameState | null>;
        parsedSaves[saveId] = null;
        localStorage.setItem("saves", JSON.stringify(parsedSaves));

        this.events.emit({ type: "saveDeleted", saveId: saveId });
        return saveId;
    }

    getSave(saveId: SaveId): GameState | null {
        const saves = localStorage.getItem("saves");
        if (!saves) {
            this.events.emit({ type: "saveLoadFailed", reason: "No saves found" });
            return null;
        }

        const parsedSaves = JSON.parse(saves) as Record<SaveId, GameState>;
        const save = parsedSaves[saveId];

        if (!save) {
            this.events.emit({ type: "saveLoadFailed", reason: `Save ${saveId} not found` });
            return null;
        }

        return structuredClone(save);
    }

    getAllSaves(): SaveSlots | null {
        const saves = localStorage.getItem("saves");
        if (!saves) {
            this.events.emit({ type: "saveLoadFailed", reason: "No saves found" });
            return null;
        }

        const parsedSaves = JSON.parse(saves) as SaveSlots | null;
        return structuredClone(parsedSaves);
    }
}