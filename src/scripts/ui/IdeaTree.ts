import type { FitViewOptions } from "@xyflow/react";
import {
   CarthaginianIdeas,
   SuperintelligenceIdeas,
   type IdeaDefinition,
   type SuperintelligenceIdea,
} from "../../../shared/definitions/IdeaDefinitions";
import type { Upgrade } from "../../../shared/definitions/UpgradeDefinitions";
import {
   getCarthageCivilizationIdeas,
   getSuperintelligenceIdeaHappinessCost,
   getSuperintelligenceSolvedCount,
   getSuperintelligenceUnlockCost,
} from "../../../shared/logic/BuildingLogic";
import { Config } from "../../../shared/logic/Config";
import type { GameState } from "../../../shared/logic/GameState";
import { getScienceAmount, tryDeductScience } from "../../../shared/logic/TechLogic";
import { Tick } from "../../../shared/logic/TickLogic";
import { formatNumber, sizeOf } from "../../../shared/utilities/Helper";
import { $t, L } from "../../../shared/utilities/i18n";
import { isSteam, SteamClient } from "../rpc/SteamClient";

export interface IIdeaTree {
   title: () => string;
   panelWidthRem: number;
   fitViewOptions: (remSize: number) => FitViewOptions;
   ideas: Partial<Record<Upgrade, IdeaDefinition<Upgrade>>>;
   stats: (gs: GameState) => { label: string; value: string }[];
   canAfford: (gs: GameState) => boolean;
   costs: (gs: GameState, idea: Upgrade) => { met: boolean; label: string }[];
   pay: (gs: GameState) => boolean;
   unlockLabel: () => string;
   onUnlocked?: (gs: GameState) => void;
}

export const CarthageIdeaTree: IIdeaTree = {
   title: () => $t(L.CivilizationIdeas),
   panelWidthRem: 22,
   fitViewOptions: () => ({ maxZoom: 1, padding: 0.03 }),
   ideas: CarthaginianIdeas,
   stats: (gs) => {
      const { total, used } = getCarthageCivilizationIdeas(gs);
      return [
         { label: $t(L.IdeaPoints), value: `${total - used}/${total}` },
         { label: $t(L.UnlockedIdeas), value: `${used}/${sizeOf(CarthaginianIdeas)}` },
      ];
   },
   canAfford: (gs) => {
      const { total, used } = getCarthageCivilizationIdeas(gs);
      return total > used;
   },
   costs: (gs, idea) => {
      if (gs.unlockedUpgrades[idea]) {
         return [];
      }
      const { total, used } = getCarthageCivilizationIdeas(gs);
      const available = total - used;
      return [{ met: available > 0, label: $t(L.OneIdeaPointAvailable, { available }) }];
   },
   pay: () => true,
   unlockLabel: () => $t(L.UnlockIdea),
   onUnlocked: (gs) => {
      if (isSteam() && getCarthageCivilizationIdeas(gs).used === sizeOf(CarthaginianIdeas)) {
         SteamClient.unlockAchievement("AFullCothon");
      }
   },
};

export const SuperintelligenceIdeaTree: IIdeaTree = {
   title: () => $t(L.ScientificProblems),
   panelWidthRem: 34,
   fitViewOptions(remSize) {
      return {
         maxZoom: 1.5,
         padding: { x: 0.03, y: 0.03, right: `${(this.panelWidthRem + 3) * remSize}px` },
      };
   },
   ideas: SuperintelligenceIdeas,
   stats: (gs) => {
      const solved = getSuperintelligenceSolvedCount(gs);
      const total = sizeOf(SuperintelligenceIdeas);
      const stats = [{ label: $t(L.SolvedProblems), value: `${solved}/${total}` }];
      if (solved < total) {
         stats.push({
            label: $t(L.NextProblemCost),
            value: `${formatNumber(getSuperintelligenceUnlockCost(gs))} ${Config.Material.Science.name()}`,
         });
      }
      return stats;
   },
   canAfford: (gs) =>
      Tick.current.specialBuildings.has("Superintelligence") &&
      getScienceAmount(gs) >= getSuperintelligenceUnlockCost(gs),
   costs: (gs, idea) => {
      const happiness = getSuperintelligenceIdeaHappinessCost(idea as SuperintelligenceIdea);
      const penalty = { met: true, label: $t(L.MinusXHappiness, { value: happiness }) };
      if (gs.unlockedUpgrades[idea]) {
         return [penalty];
      }
      const cost = getSuperintelligenceUnlockCost(gs);
      const available = getScienceAmount(gs);
      return [
         {
            met: available >= cost,
            label: $t(L.XScience, { cost: formatNumber(cost) }),
         },
         penalty,
      ];
   },
   pay: (gs) => tryDeductScience(getSuperintelligenceUnlockCost(gs), gs),
   unlockLabel: () => $t(L.SolveProblem),
};
