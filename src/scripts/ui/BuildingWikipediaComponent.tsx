import { LazyTippy } from "./LazyTippy";
import { memo } from "react";
import { Config } from "../../../shared/logic/Config";
import { RESTITUTOR_STEAM_URL } from "../../../shared/logic/Constants";
import { notifyGameStateUpdate } from "../../../shared/logic/GameStateLogic";
import { $t, L } from "../../../shared/utilities/i18n";
import Restitutor from "../../images/Restitutor.png";
import { useGameState } from "../Global";
import { openUrl } from "../utilities/Platform";
import type { IBuildingComponentProps } from "./BuildingPage";
import { html } from "./RenderHTMLComponent";

import { WikipediaEmbed } from "./WikipediaEmbed";

function _BuildingWikipediaComponent({ gameState, xy }: IBuildingComponentProps): React.ReactNode {
   const type = gameState.tiles.get(xy)?.building?.type;
   if (!type) {
      return null;
   }
   const wikipedia = Config.Building[type].wikipedia;
   if (!wikipedia) {
      return null;
   }
   return (
      <>
         <RestitutorComponent />
         <WikipediaEmbed
            key={wikipedia}
            wikipedia={wikipedia}
            name={Config.Building[type].name()}
            className="mb10"
         />
      </>
   );
}

export const BuildingWikipediaComponent = memo(_BuildingWikipediaComponent, (prev, next) => {
   return prev.gameState === next.gameState && prev.xy === next.xy;
});

function RestitutorComponent(): React.ReactNode {
   const gs = useGameState();
   if (gs.unlockedUpgrades.Restitutor) {
      return null;
   }
   return (
      <LazyTippy content={html($t(L.RestitutorDescHTML))}>
         <div
            className="inset-shallow mb10 pointer"
            onClick={() => {
               openUrl(RESTITUTOR_STEAM_URL);
               gs.unlockedUpgrades.Restitutor = true;
               notifyGameStateUpdate();
            }}
         >
            <img src={Restitutor} style={{ width: "100%", display: "block" }} />
         </div>
      </LazyTippy>
   );
}
