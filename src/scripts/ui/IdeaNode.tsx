import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { getIdeaDesc } from "../../../shared/definitions/IdeaDefinitions";
import type { Upgrade } from "../../../shared/definitions/UpgradeDefinitions";
import { Config } from "../../../shared/logic/Config";
import type { GameState } from "../../../shared/logic/GameState";
import { notifyGameStateUpdate } from "../../../shared/logic/GameStateLogic";
import { cls } from "../../../shared/utilities/Helper";
import { useGameState } from "../Global";
import { playError, playUpgrade } from "../visuals/Sound";
import type { IIdeaTree } from "./IdeaTree";

export type IdeaState = "unlocked" | "unlockable" | "locked";

type IdeaNode = Node<
   { tree: IIdeaTree; upgrade: Upgrade; requires: Upgrade[]; selected: boolean },
   "IdeaNode"
>;

const IdeaStateIcon: Record<IdeaState, string> = {
   unlocked: "check_circle",
   unlockable: "add_circle",
   locked: "lock",
};

export function IdeaNode({ data }: NodeProps<IdeaNode>) {
   const { tree, upgrade, requires, selected } = data;
   const gs = useGameState();
   const state = getIdeaState(gs, tree, upgrade, requires);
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

export function getIdeaState(
   gs: GameState,
   tree: IIdeaTree,
   upgrade: Upgrade,
   requires: Upgrade[],
): IdeaState {
   if (gs.unlockedUpgrades[upgrade]) {
      return "unlocked";
   }
   if (requires.every((u) => gs.unlockedUpgrades[u]) && tree.canAfford(gs)) {
      return "unlockable";
   }
   return "locked";
}

export function unlockIdea(gs: GameState, tree: IIdeaTree, upgrade: Upgrade, requires: Upgrade[]): void {
   if (getIdeaState(gs, tree, upgrade, requires) !== "unlockable" || !tree.pay(gs)) {
      playError();
      return;
   }
   Config.Upgrade[upgrade].onUnlocked?.(gs);
   gs.unlockedUpgrades[upgrade] = true;
   tree.onUnlocked?.(gs);
   playUpgrade();
   notifyGameStateUpdate();
}
