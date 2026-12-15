import { getSuperintelligenceHappinessCost } from "../../../shared/logic/BuildingLogic";
import { Config } from "../../../shared/logic/Config";
import { formatNumber } from "../../../shared/utilities/Helper";
import { $t, L } from "../../../shared/utilities/i18n";
import { playClick } from "../visuals/Sound";
import { BuildingColorComponent } from "./BuildingColorComponent";
import { BuildingDescriptionComponent } from "./BuildingDescriptionComponent";
import type { IBuildingComponentProps } from "./BuildingPage";
import { BuildingValueComponent } from "./BuildingValueComponent";
import { BuildingWikipediaComponent } from "./BuildingWikipediaComponent";
import { showModal } from "./GlobalModal";
import { SuperintelligenceIdeaTree } from "./IdeaTree";
import { IdeaTreeModal } from "./IdeaTreeModal";

export function SuperintelligenceBuildingBody({ gameState, xy }: IBuildingComponentProps): React.ReactNode {
   const building = gameState.tiles.get(xy)?.building;
   if (!building) {
      return null;
   }
   const happiness = getSuperintelligenceHappinessCost(gameState);
   const koti = building.resources.Koti ?? 0;
   return (
      <div className="window-body">
         <BuildingDescriptionComponent gameState={gameState} xy={xy} />
         <fieldset>
            <legend>{$t(L.ScientificProblems)}</legend>
            <ul className="tree-view">
               {SuperintelligenceIdeaTree.stats(gameState).map(({ label, value }) => (
                  <li className="row" key={label}>
                     <div className="f1">{label}</div>
                     <div className="text-strong">{value}</div>
                  </li>
               ))}
               {happiness > 0 && (
                  <li className="row">
                     <div className="f1">{$t(L.Happiness)}</div>
                     <div className="text-strong text-red">-{happiness}</div>
                  </li>
               )}
               {koti > 0 && (
                  <li className="row">
                     <div className="f1">{Config.Material.Koti.name()}</div>
                     <div className="text-strong">{formatNumber(koti)}</div>
                  </li>
               )}
            </ul>
            <div className="separator" />
            <button
               className="w100 text-strong row"
               onClick={() => {
                  playClick();
                  showModal(<IdeaTreeModal tree={SuperintelligenceIdeaTree} />);
               }}
            >
               <div className="m-icon small">psychology</div>
               <div className="f1">{$t(L.ScientificProblems)}</div>
            </button>
         </fieldset>
         <BuildingValueComponent gameState={gameState} xy={xy} />
         <BuildingWikipediaComponent gameState={gameState} xy={xy} />
         <BuildingColorComponent gameState={gameState} xy={xy} />
      </div>
   );
}
