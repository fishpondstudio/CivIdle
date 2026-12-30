import type { IPointData } from "pixi.js";
import { useEffect, useState } from "react";
import {
   MAX_BLUEPRINTS,
   canAddToBlueprint,
   canPlaceBlueprint,
   exportBlueprint,
   getBlueprintPlacements,
   getBlueprintReach,
   getUniqueBlueprintName,
   hasBuildableBuilding,
   makeBlueprint,
   placeBlueprint,
   type IBlueprint,
} from "../../../shared/logic/BlueprintLogic";
import {
   getGameOptions,
   notifyGameOptionsUpdate,
   notifyGameStateUpdate,
} from "../../../shared/logic/GameStateLogic";
import { getGrid } from "../../../shared/logic/IntraTickCache";
import { getShortcutKey } from "../../../shared/logic/Shortcut";
import { pointToTile, type Tile } from "../../../shared/utilities/Helper";
import { $t, L } from "../../../shared/utilities/i18n";
import { useGameOptions, useGameState } from "../Global";
import { WorldScene, type ITileInteraction, type ITileOverlay } from "../scenes/WorldScene";
import { useShortcut } from "../utilities/Hook";
import { Singleton } from "../utilities/Singleton";
import { playClick, playError } from "../visuals/Sound";
import { DeleteBlueprintModal } from "./DeleteBlueprintModal";
import { hasOpenModal, showModal, showToast } from "./GlobalModal";
import { ImportBlueprintModal } from "./ImportBlueprintModal";
import { LazyTippy } from "./LazyTippy";
import { MenuComponent } from "./MenuComponent";
import { PlaceBlueprintModal } from "./PlaceBlueprintModal";
import { SaveBlueprintModal } from "./SaveBlueprintModal";
import { TitleBarComponent } from "./TitleBarComponent";

const BLUE = 0x3498db;
const RED = 0xe74c3c;

type BlueprintMode =
   | { type: "list" }
   | { type: "select"; tiles: Tile[] }
   | { type: "place"; blueprint: IBlueprint; rotation: number; center: IPointData | null };

export function BlueprintPage(): React.ReactNode {
   const gs = useGameState();
   const options = useGameOptions();
   const [mode, setMode] = useState<BlueprintMode>({ type: "list" });
   const [active, setActive] = useState<IBlueprint | null>(null);

   const selected =
      mode.type === "select"
         ? mode.tiles.filter((tile) => {
              const building = gs.tiles.get(tile)?.building;
              return building && canAddToBlueprint(building.type);
           })
         : [];

   const addBlueprint = (blueprint: IBlueprint) => {
      options.blueprints.push({
         ...blueprint,
         name: getUniqueBlueprintName(blueprint.name, options.blueprints),
      });
      notifyGameOptionsUpdate(options);
   };

   const rotate = () => {
      if (mode.type !== "place" || hasOpenModal()) {
         return;
      }
      playClick();
      setMode({ ...mode, rotation: (mode.rotation + 1) % 6 });
   };

   const onSelectClick = (point: IPointData) => {
      if (!getGrid(gs).isValid(point)) {
         return;
      }
      const tile = pointToTile(point);
      if (selected.includes(tile)) {
         playClick();
         setMode({ type: "select", tiles: selected.filter((t) => t !== tile) });
         return;
      }
      const tileData = gs.tiles.get(tile);
      if (
         !tileData?.explored ||
         !tileData.building ||
         !canAddToBlueprint(tileData.building.type) ||
         (selected.length > 0 && !getBlueprintReach(selected, gs).has(tile))
      ) {
         playError();
         return;
      }
      playClick();
      setMode({ type: "select", tiles: [...selected, tile] });
   };

   const onPlaceClick = (point: IPointData) => {
      if (mode.type !== "place") {
         return;
      }
      // Touch devices have no hover: the first tap moves the preview, the second one confirms
      if (mode.center?.x !== point.x || mode.center?.y !== point.y) {
         setMode({ ...mode, center: point });
         return;
      }
      const { blueprint, rotation } = mode;
      if (!canPlaceBlueprint(getBlueprintPlacements(blueprint, point, rotation, gs))) {
         playError();
         return;
      }
      showModal(
         <PlaceBlueprintModal
            blueprint={blueprint}
            onPlace={(keys, level) => {
               if (!placeBlueprint(blueprint, point, rotation, keys, level, gs, getGameOptions())) {
                  playError();
                  showToast($t(L.BlueprintPlaceFailed));
                  return;
               }
               notifyGameStateUpdate();
               setMode({ type: "list" });
            }}
         />,
      );
   };

   const onPlaceMove = (point: IPointData) => {
      if (hasOpenModal()) {
         return;
      }
      setMode((m) => {
         if (m.type !== "place" || (m.center?.x === point.x && m.center?.y === point.y)) {
            return m;
         }
         return { ...m, center: point };
      });
   };

   useShortcut("BlueprintPageRotate", rotate, [mode]);

   useEffect(() => {
      const scene = Singleton().sceneManager.getCurrent(WorldScene);
      return () => scene?.setTileInteraction(null);
   }, []);

   useEffect(() => {
      const scene = Singleton().sceneManager.getCurrent(WorldScene);
      if (!scene) {
         return;
      }
      let interaction: ITileInteraction | null = null;
      const overlays: ITileOverlay[] = [];
      switch (mode.type) {
         case "select": {
            interaction = { onClick: onSelectClick };
            getBlueprintReach(selected, gs).forEach((tile) => {
               overlays.push(selected.includes(tile) ? { tile, color: BLUE } : { tile });
            });
            break;
         }
         case "place": {
            interaction = { onClick: onPlaceClick, onMove: onPlaceMove };
            if (mode.center) {
               getBlueprintPlacements(mode.blueprint, mode.center, mode.rotation, gs).forEach((p) => {
                  switch (p.status) {
                     case "empty":
                        overlays.push({ tile: p.tile, building: p.building.type });
                        break;
                     case "match":
                        overlays.push({ tile: p.tile, color: BLUE });
                        break;
                     case "conflict":
                        overlays.push({ tile: p.tile, color: RED });
                        break;
                  }
               });
            }
            break;
         }
      }
      scene.setTileInteraction(interaction);
      scene.drawTileOverlays(overlays);
   });

   const rotateShortcut = options.shortcuts.BlueprintPageRotate;
   const isFull = options.blueprints.length >= MAX_BLUEPRINTS;

   return (
      <div className="window">
         <TitleBarComponent>{$t(L.Blueprints)}</TitleBarComponent>
         <MenuComponent />
         <div className="window-body">
            {mode.type === "list" ? (
               <>
                  <div className="row mb10">
                     <button
                        className="f1"
                        disabled={isFull}
                        onClick={() => {
                           playClick();
                           setMode({ type: "select", tiles: [] });
                        }}
                     >
                        {$t(L.BlueprintNew)}
                     </button>
                     <button
                        className="f1 ml5"
                        disabled={isFull}
                        onClick={() => {
                           playClick();
                           showModal(<ImportBlueprintModal onImport={addBlueprint} />);
                        }}
                     >
                        {$t(L.BlueprintImport)}
                     </button>
                  </div>
                  <fieldset>
                     <legend>
                        {$t(L.Blueprints)} ({options.blueprints.length}/{MAX_BLUEPRINTS})
                     </legend>
                     {options.blueprints.map((blueprint, i) => (
                        <div key={i} className="row mv5">
                           <div
                              className="f1 pointer"
                              onClick={() => {
                                 playClick();
                                 setActive(active === blueprint ? null : blueprint);
                              }}
                           >
                              {blueprint.name}
                           </div>
                           {active === blueprint ? (
                              <>
                                 {hasBuildableBuilding(blueprint, gs) ? (
                                    <div
                                       className="m-icon small pointer ml10"
                                       title={$t(L.BlueprintPlace)}
                                       onClick={() => {
                                          playClick();
                                          setMode({ type: "place", blueprint, rotation: 0, center: null });
                                       }}
                                    >
                                       place_item
                                    </div>
                                 ) : (
                                    <LazyTippy content={$t(L.BlueprintNoneBuildable)}>
                                       <div className="m-icon small text-grey ml10">place_item</div>
                                    </LazyTippy>
                                 )}
                                 <div
                                    className="m-icon small pointer ml10"
                                    title={$t(L.BlueprintExport)}
                                    onClick={async () => {
                                       try {
                                          await navigator.clipboard.writeText(exportBlueprint(blueprint));
                                          playClick();
                                          showToast($t(L.BlueprintExported));
                                       } catch (error) {
                                          playError();
                                          showToast(error);
                                       }
                                    }}
                                 >
                                    content_copy
                                 </div>
                                 <div
                                    className="m-icon small pointer ml10"
                                    title={$t(L.BlueprintDelete)}
                                    onClick={() => {
                                       playClick();
                                       showModal(
                                          <DeleteBlueprintModal
                                             blueprint={blueprint}
                                             onDelete={() => {
                                                options.blueprints = options.blueprints.filter(
                                                   (b) => b !== blueprint,
                                                );
                                                notifyGameOptionsUpdate(options);
                                             }}
                                          />,
                                       );
                                    }}
                                 >
                                    delete
                                 </div>
                              </>
                           ) : null}
                        </div>
                     ))}
                  </fieldset>
               </>
            ) : (
               <>
                  <div className="mb10">
                     {mode.type === "select" ? $t(L.BlueprintSelectDesc) : $t(L.BlueprintPlaceDesc)}
                  </div>
                  <div className="row">
                     {mode.type === "select" ? (
                        <button
                           className="f1"
                           disabled={selected.length === 0}
                           onClick={() => {
                              playClick();
                              showModal(
                                 <SaveBlueprintModal
                                    onSave={(name, keys) => {
                                       const blueprint = makeBlueprint(name, selected, keys, gs);
                                       if (!blueprint) {
                                          playError();
                                          return;
                                       }
                                       addBlueprint(blueprint);
                                       setMode({ type: "list" });
                                    }}
                                 />,
                              );
                           }}
                        >
                           {$t(L.BlueprintSave)}
                        </button>
                     ) : (
                        <button className="f1" onClick={rotate}>
                           {$t(L.BlueprintRotate)}
                           {rotateShortcut ? ` (${getShortcutKey(rotateShortcut)})` : null}
                        </button>
                     )}
                     <button
                        className="f1 ml5"
                        onClick={() => {
                           playClick();
                           setMode({ type: "list" });
                        }}
                     >
                        {$t(L.Cancel)}
                     </button>
                  </div>
               </>
            )}
         </div>
      </div>
   );
}
