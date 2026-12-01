// Data
import settingsData from "../../data/settings.json";

// Dependencies
import { Link } from "react-router-dom";
import { useState, useEffect, memo } from "react";
import { useLocalStorage } from "usehooks-ts";
import { produce } from "immer";

// Components
import ComponentBorder from "../ui/ComponentBorder";

// Hooks
import { useStore } from "@/stores";
import { useSaveManager } from "../../hooks/useSaveManager";
import { useConfirmDialog } from "@/hooks";

// Stylesheet
import styles from "./OptionButtons.module.css";
import { useUIStore } from "@/stores/uiStore";

function OptionButtons() {
    // Stores
    const currentTurn = useStore("game", (s) => s.game.currentTurn);
    const currentSave = useStore("game", (s) => s.game.currentSave);
    const { saveGame } = useSaveManager(currentSave);
    const [CDComponent, confirm] = useConfirmDialog();
    const [CDComponent2, confirm2] = useConfirmDialog(1);
    const [, setSettings] = useLocalStorage("settings", settingsData);

    const setData = useUIStore((s) => s.setData);
    const showLog = useUIStore((s) => s.data.showLog);

    function showLogFn() {
        setData({ showLog: true });
    }

    function showBestiaryFn() {
        setData({ showBestiary: true });
    }

    const handleSaveGame = async () => {
        if (typeof confirm !== "function") return;
        const result = await confirm("Do you want to overwrite your save? This action cannot be undone.");
        if (result) {
            saveGame();
            showLastCScreen();
        }
    };

    const showLastCScreen = async () => {
        if (typeof confirm2 !== "function") return;
        const result = await confirm2("Game saved!");
    }

    return (
        <>
            {CDComponent}
            {CDComponent2}
            <ComponentBorder title="Options" borderStyles={{ backgroundColor: "#112" }} titleStyles={{ backgroundColor: "#112" }}>
                <div className={styles.opContainer}>
                    <button className="default" onClick={showLogFn} disabled={!(currentTurn === "player")}>
                        Log
                    </button>
                    <button className="default" onClick={showBestiaryFn} disabled={!(currentTurn === "player")}>
                        Bestiary
                    </button>
                    <Link to="/settings">
                        <button className="default" disabled={!(currentTurn === "player")}>
                            Settings
                        </button>
                    </Link>
                    <Link to="/menu">
                        <button className="default" disabled={!(currentTurn === "player")}>
                            Menu
                        </button>
                    </Link>
                    <button className="default" onClick={handleSaveGame} disabled={!(currentTurn === "player")}>
                        Save Game
                    </button>
                </div>
            </ComponentBorder>
        </>
    );
}

export default memo(OptionButtons);
