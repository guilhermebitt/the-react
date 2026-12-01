import { CombatAction } from "@/engine/actions/types";
import { ActionHandlerContext, HandlerResult } from "../types";

export function attackHandler(
  context: ActionHandlerContext,
  action: Extract<CombatAction, { type: "attack" }>
): HandlerResult {
  const result = context.combat.resolveAttack(
    context.state,
    action.attackerId,
    action.targetId
  );

  return {
    success: true,
    ...result,
  };
}