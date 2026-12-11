import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { CarthaginianIdeas, getIdeaDesc } from "../../../shared/definitions/IdeaDefinitions";
import type { Upgrade } from "../../../shared/definitions/UpgradeDefinitions";
import { getCarthageCivilizationIdeas } from "../../../shared/logic/BuildingLogic";
import { Config } from "../../../shared/logic/Config";
import type { GameState } from "../../../shared/logic/GameState";
import { notifyGameStateUpdate } from "../../../shared/logic/GameStateLogic";
import { cls, entriesOf } from "../../../shared/utilities/Helper";
import { useGameState } from "../Global";
import { isSteam, SteamClient } from "../rpc/SteamClient";
import { playError, playUpgrade } from "../visuals/Sound";

export type IdeaState = "unlocked" | "unlockable" | "locked";

type IdeaNode = Node<{ upgrade: Upgrade; requires: Upgrade[]; selected: boolean }, "IdeaNode">;

const IdeaStateIcon: Record<IdeaState, string> = {
   unlocked: "check_circle",
   unlockable: "add_circle",
   locked: "lock",
};

export function IdeaNode({ data }: NodeProps<IdeaNode>) {
   const { upgrade, requires, selected } = data;
   const gs = useGameState();
   const state = getIdeaState(gs, upgrade, requires);
   return (
      <div className={cls("idea-tree-node", state, selected ? "selected" : null)}>
         <div className="idea-tree-node-title">
            <div className="f1">{Config.Upgrade[upgrade].name()}</div>
            <div className="m-icon fill">{IdeaStateIcon[state]}</div>
         </div>
         <div className="idea-tree-node-desc">{getIdeaDesc(upgrade)}</div>
         <Handle
            className="idea-tree-node-handle"
            type="source"
            position={Position.Bottom}
            isConnectable={false}
         />
         <Handle
            className="idea-tree-node-handle"
            type="target"
            position={Position.Top}
            isConnectable={false}
         />
      </div>
   );
}

export function getIdeaState(gs: GameState, upgrade: Upgrade, requires: Upgrade[]): IdeaState {
   if (gs.unlockedUpgrades[upgrade]) {
      return "unlocked";
   }
   const { total, used } = getCarthageCivilizationIdeas(gs);
   if (total - used > 0 && requires.every((u) => gs.unlockedUpgrades[u])) {
      return "unlockable";
   }
   return "locked";
}

export function unlockIdea(gs: GameState, upgrade: Upgrade, requires: Upgrade[]): void {
   if (getIdeaState(gs, upgrade, requires) !== "unlockable") {
      playError();
      return;
   }
   Config.Upgrade[upgrade].onUnlocked?.(gs);
   gs.unlockedUpgrades[upgrade] = true;
   checkAchievement(gs);
   playUpgrade();
   notifyGameStateUpdate();
}

function checkAchievement(gs: GameState) {
   for (const [idea, def] of entriesOf(CarthaginianIdeas)) {
      if (!gs.unlockedUpgrades[def.upgrade]) {
         return;
      }
   }

   if (isSteam()) {
      SteamClient.unlockAchievement("AFullCothon");
   }
}
