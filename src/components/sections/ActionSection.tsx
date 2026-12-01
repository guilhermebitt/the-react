import { memo, useCallback, useEffect, useState } from "react";

import * as funcs from "../../utils/functions";
import ActionButtons from "../common/ActionButtons";
import Terminal from "../game/Terminal";
import Stats from "../ui/Stats";
import ConfirmDialog from "../common/ConfirmDialog";

import { useLogic, usePerkLogic } from "@/hooks";
import { useStore } from "@/stores";
import { useEngineStore } from "@/stores/engineStore";
import { GameState, PLAYER_ID } from "@/engine/core/types";
import { ObjectID } from "@/engine/core/go-c";
import { shallowEqual, useEngineSelector } from "@/hooks/useEngineSelector";
import { Enemy } from "@/utils/entities";

import styles from "./sections.module.css";

type ConfirmDialogState = {
  visible: boolean;
  message: string;
  onConfirm: (() => void) | null;
  onCancel: (() => void) | null;
};

function ActionSection() {
  const dispatch = useEngineStore((state) => state.dispatch);
  const inventory = useStore("inventory", "actions");
  const logic = useLogic();
  const [targetId, setTargetId] = useState<ObjectID | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>({
    visible: false,
    message: "Are you sure?",
    onConfirm: null,
    onCancel: null,
  });

  const enemies = useEngineSelector(
    useCallback((state: GameState) =>
      state.world.getAll<"enemy" | "health">()
        .filter((enemy) => enemy.get("enemy") !== undefined)
        .filter((enemy) => (enemy.get("health")?.get().current ?? 0) > 0)
        .map((enemy) => enemy.id),
    []),
    shallowEqual
  );

  const phase = useEngineSelector(
    useCallback((state: GameState) => state.phase, []),
    Object.is
  );

  useEffect(() => {
    if (targetId && enemies.includes(targetId)) return;
    setTargetId(enemies[0] ?? null);
  }, [enemies, targetId]);

  const doAttack = useCallback(() => {
    if (phase !== "playerTurn") return;
    /* if (!targetId) {
      funcs.phrase("Select a target!");
      return;
    } */

    /* dispatch({
      type: "attack",
      attackerId: PLAYER_ID,
      targetId: targetId ?? "",
    }); */

    dispatch({
      type: "debug",
      message: `Attack action attempted from ${PLAYER_ID} on target ${targetId ?? "none"}`,
    })
  }, [dispatch, phase, targetId]);

  const confirmScreen = useCallback(
    (onConfirm: (() => void) | null, onCancel: (() => void) | null, msg = "Are you sure?") => {
      setConfirmDialog({
        visible: true,
        message: msg,
        onConfirm,
        onCancel: onCancel ?? (() => setConfirmDialog((previous) => ({ ...previous, visible: false }))),
      });
    },
    []
  );

  const endTurn = useCallback(() => {
    if (phase !== "playerTurn") return;

    confirmScreen(
      () => logic.switchTurn(),
      null,
      "Are you sure?"
    );
  }, [confirmScreen, logic, phase]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "q") document.getElementById("attack")?.click();
      if (event.key === "r") document.getElementById("endturn")?.click();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className={styles.actSecContainer}>
      <ConfirmDialog
        visible={confirmDialog.visible}
        message={confirmDialog.message}
        onConfirm={() => {
          confirmDialog.onConfirm?.();
          setConfirmDialog((previous) => ({ ...previous, visible: false }));
        }}
        onCancel={() => {
          confirmDialog.onCancel?.();
        }}
      />

      <ActionButtons
        attack={doAttack}
        changeAnim={null}
        sendMsg={() => inventory.addItem("iron_sword")}
        endTurn={endTurn}
      />
      <Terminal />
      <Stats />
    </div>
  );
}

export function ActionSectionOld() {
  const logic = useLogic();
  const perkLogic = usePerkLogic();
  const [confirmDialog, setConfirmDialog] = useState({
    visible: false,
    message: "Are you sure?",
    onConfirm: null as null | (() => void),
    onCancel: null as null | (() => void),
  });

  const playerActions = useStore("player", "actions");
  const enemiesActions = useStore("enemies", "actions");
  const inventory = useStore("inventory", "actions");
  const game = useStore("game", "actions");

  const doAttack = useCallback(() => {
    if (game.getCurrent().currentTurn !== "player") return;
    if (playerActions.getCurrent().actionsLeft <= 0)
      return funcs.phrase("You do not have actions left! End your turn.");
    const target = enemiesActions.getCurrent(game.getCurrent().target);
    if (Array.isArray(target)) return;
    if ((target as Enemy)?.currentAnim === "death")
      return funcs.phrase("This enemy is dead.");

    const { attackMsg, timeToWait, loot, isDead, crit } = playerActions
      .getCurrent()
      .attack(target as Enemy);
    if (isDead) {
      perkLogic.updatePlayerOnKill();
      game.update({ "eventData.kills": (previous: number) => previous + 1 });
    }

    const lastTurn = game.getCurrent().currentTurn;
    game.update({ currentTurn: "onAction" });

    setTimeout(() => {
      game.update({ currentTurn: lastTurn });
    }, timeToWait);

    funcs.phrase(attackMsg, (crit ?? 1) > 1 ? "salmon" : "white");
    loot?.experience && funcs.phrase(`You gained ${loot.experience} points of experience.`);
    playerActions.update({ actionsLeft: (previous: number) => previous - 1 });
  }, []);

  const confirmScreen = useCallback(
    (onConfirm: (() => void) | null, onCancel: (() => void) | null, msg = "Are you sure?") => {
      setConfirmDialog({
        visible: true,
        message: msg,
        onConfirm: onConfirm || (() => {}),
        onCancel: onCancel || (() => setConfirmDialog((previous) => ({ ...previous, visible: false }))),
      });
    },
    []
  );

  return (
    <div className={styles.actSecContainer}>
      <ConfirmDialog
        visible={confirmDialog.visible}
        message={confirmDialog.message}
        onConfirm={() => {
          confirmDialog.onConfirm?.();
          setConfirmDialog((previous) => ({ ...previous, visible: false }));
        }}
        onCancel={() => {
          confirmDialog.onCancel?.();
          setConfirmDialog((previous) => ({ ...previous, visible: false }));
        }}
      />

      <ActionButtons
        attack={doAttack}
        changeAnim={null}
        sendMsg={() => inventory.addItem("iron_sword")}
        endTurn={() =>
          game.getCurrent().currentTurn === "player" &&
          confirmScreen(() => {
            logic.switchTurn();
          }, null)
        }
      />
      <Terminal />
      <Stats />
    </div>
  );
}

export default memo(ActionSection);
