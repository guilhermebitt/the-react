import { CombatSystem } from "./CombatSystem";
import { GameLogSystem } from "./GameLogSystem";
import { GameSystem } from "./GameSystem";
import { SaveSystem } from "./SaveSystem";

export * from "./CombatSystem";
export * from "./GameSystem";
export * from "./GameLogSystem";
export * from "./SaveSystem";

export type System = CombatSystem | GameSystem | GameLogSystem | SaveSystem;

export interface Systems {
  "combat": CombatSystem;
  "game": GameSystem;
  "log": GameLogSystem;
  "save": SaveSystem;
};