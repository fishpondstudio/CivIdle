import { useState } from "react";
import { Config } from "../../../shared/logic/Config";
import { MAX_OFFLINE_PRODUCTION_SEC } from "../../../shared/logic/Constants";
import {
   type ExtraTileInfoType,
   ExtraTileInfoTypes,
   getTranslatedPercentage,
   ResourcePanelSectionLabels,
   ResourcePanelSections,
   TransportSourceCacheTimeoutMax,
   TransportSourceCacheTimeoutMin,
} from "../../../shared/logic/GameState";
import { getGameOptions, notifyGameOptionsUpdate } from "../../../shared/logic/GameStateLogic";
import {
   MAX_ELECTRIFICATION_LEVEL,
   PRIORITY_MAX,
   PRIORITY_MIN,
   STOCKPILE_CAPACITY_MAX,
   STOCKPILE_CAPACITY_MIN,
   STOCKPILE_MAX_MAX,
   STOCKPILE_MAX_MIN,
} from "../../../shared/logic/Tile";
import { Planner } from "../../../shared/logic/TransportSourcePlanner";
import {
   UserAttributes,
   type UserColors,
   UserColorsMapping,
   UserColorsNames,
} from "../../../shared/utilities/Database";
import {
   clamp,
   formatHM,
   formatPercent,
   hasFlag,
   keysOf,
   resolveIn,
   safeParseInt,
   sizeOf,
} from "../../../shared/utilities/Helper";
import { $t, L } from "../../../shared/utilities/i18n";
import { useGameOptions } from "../Global";
import { Todo } from "../logic/Todo";
import { client, OnUserChanged, useUser } from "../rpc/RPCClient";
import { jsxMapOf } from "../utilities/Helper";
import { openUrl } from "../utilities/Platform";
import { regenerateGreatPersonImages } from "../visuals/GreatPersonVisual";
import { playClick, playError } from "../visuals/Sound";
import { ChangeSoundComponent } from "./ChangeSoundComponent";
import { showHTMLToast, showToast } from "./GlobalModal";
import { KeepersOfOurServerComponent } from "./KeepersOfOurServerComponent";
import { LanguageSelect } from "./LanguageSelectComponent";
import { LazyTippy } from "./LazyTippy";
import { MenuComponent } from "./MenuComponent";
import { html, RenderHTML } from "./RenderHTMLComponent";
import { recoverFromServer } from "./SaveCorruptedPage";
import { MiscTextureComponent } from "./TextureSprites";
import { TextWithHelp } from "./TextWithHelpComponent";
import { TitleBarComponent } from "./TitleBarComponent";
import { ToggleComponent } from "./ToggleComponent";
import { WarningComponent } from "./WarningComponent";

export function GameplayOptionPage(): React.ReactNode {
   const options = useGameOptions();
   const user = useUser();
   return (
      <div className="window">
         <TitleBarComponent>{$t(L.Gameplay)}</TitleBarComponent>
         <MenuComponent />
         <div className="window-body">
            <fieldset>
               <legend>{$t(L.Language)}</legend>
               <LanguageSelect className="w100" />
               {options.language !== "en" ? (
                  <div
                     className="mt5 text-link"
                     onClick={() =>
                        openUrl("https://github.com/fishpondstudio/CivIdle/tree/main/shared/languages")
                     }
                  >
                     {$t(L.TranslationPercentage, {
                        language: L.CurrentLanguage,
                        percentage: formatPercent(getTranslatedPercentage()),
                     })}
                  </div>
               ) : null}
            </fieldset>
            {user && hasFlag(user.attr, UserAttributes.DLC1) && (
               <fieldset>
                  <legend className="row g5">
                     <MiscTextureComponent name="Supporter" scale={0.15} />
                     {$t(L.SupporterPackOptions)}
                  </legend>
                  <div className="row">
                     <div className="f1">{$t(L.PlayerHandleColor)}</div>
                     <select
                        value={user.color}
                        onChange={async (e) => {
                           try {
                              const color = safeParseInt(e.target.value, 0) as UserColors;
                              user.color = color;
                              OnUserChanged.emit({ ...user });
                              OnUserChanged.emit(await client.changeColor(color));
                           } catch (error) {
                              showToast(error);
                              playError();
                           }
                        }}
                        className="code"
                        style={{ color: UserColorsMapping[user.color] }}
                     >
                        {jsxMapOf(UserColorsMapping, (key, color) => {
                           return (
                              <option className="code" style={{ color }} value={key} key={key}>
                                 {UserColorsNames[key]() ?? $t(L.AccountCustomColorDefault)}
                              </option>
                           );
                        })}
                     </select>
                  </div>
               </fieldset>
            )}
            <KeepersOfOurServerComponent />
            <fieldset>
               <legend>{$t(L.GlobalBuildingDefault)}</legend>
               <div className="row mb5">
                  <div className="f1">{$t(L.DefaultBuildingLevel)}</div>
                  <div className="text-strong">{options.defaultBuildingLevel}</div>
               </div>
               <input
                  type="range"
                  min={1}
                  max={50}
                  step="1"
                  value={options.defaultBuildingLevel}
                  onChange={(e) => {
                     options.defaultBuildingLevel = clamp(safeParseInt(e.target.value, 1), 1, 50);
                     notifyGameOptionsUpdate(options);
                  }}
               />
               <div className="sep10" />
               <div className="separator"></div>
               <div className="row mb5">
                  <div className="f1">{$t(L.DefaultProductionPriority)}</div>
                  <div className="text-strong">{options.defaultProductionPriority}</div>
               </div>
               <input
                  type="range"
                  min={PRIORITY_MIN}
                  max={PRIORITY_MAX}
                  step="1"
                  value={options.defaultProductionPriority}
                  onChange={(e) => {
                     options.defaultProductionPriority = safeParseInt(e.target.value, PRIORITY_MIN);
                     notifyGameOptionsUpdate(options);
                  }}
               />
               <div className="sep10" />
               <div className="separator"></div>
               <div className="row mb5">
                  <div className="f1">{$t(L.DefaultProductionPriorityForBuildingsThatProduceWorkers)}</div>
                  <div className="text-strong">{options.defaultWorkerProductionPriority}</div>
               </div>
               <input
                  type="range"
                  min={PRIORITY_MIN}
                  max={PRIORITY_MAX}
                  step="1"
                  value={options.defaultWorkerProductionPriority}
                  onChange={(e) => {
                     options.defaultWorkerProductionPriority = safeParseInt(e.target.value, PRIORITY_MIN);
                     notifyGameOptionsUpdate(options);
                  }}
               />
               <div className="sep10" />
               <div className="separator" />
               <div className="row mb5">
                  <div className="f1">{$t(L.DefaultConstructionPriority)}</div>
                  <div className="text-strong">{options.defaultConstructionPriority}</div>
               </div>
               <input
                  type="range"
                  min={PRIORITY_MIN}
                  max={PRIORITY_MAX}
                  step="1"
                  value={options.defaultConstructionPriority}
                  onChange={(e) => {
                     options.defaultConstructionPriority = safeParseInt(e.target.value, PRIORITY_MIN);
                     notifyGameOptionsUpdate(options);
                  }}
               />
               <div className="sep10" />
               <div className="separator" />
               <div className="row mb5">
                  <div className="f1">{$t(L.DefaultWonderConstructionPriority)}</div>
                  <div className="text-strong">{options.defaultWonderConstructionPriority}</div>
               </div>
               <input
                  type="range"
                  min={PRIORITY_MIN}
                  max={PRIORITY_MAX}
                  step="1"
                  value={options.defaultWonderConstructionPriority}
                  onChange={(e) => {
                     options.defaultWonderConstructionPriority = safeParseInt(e.target.value, PRIORITY_MIN);
                     notifyGameOptionsUpdate(options);
                  }}
               />
               <div className="sep10" />
               <div className="separator"></div>
               <div className="row mb5">
                  <div className="f1">{$t(L.DefaultStockpileSettings)}</div>
                  <div className="text-strong">{options.defaultStockpileCapacity}x</div>
               </div>
               <input
                  type="range"
                  min={STOCKPILE_CAPACITY_MIN}
                  max={STOCKPILE_CAPACITY_MAX}
                  value={options.defaultStockpileCapacity}
                  onChange={(e) => {
                     options.defaultStockpileCapacity = Number.parseInt(e.target.value, 10);
                     notifyGameOptionsUpdate(options);
                  }}
               />
               <div className="sep10" />
               <div className="separator" />
               <div className="row mb5">
                  <div className="f1">{$t(L.DefaultStockpileMax)}</div>
                  <div className="text-strong">
                     {options.defaultStockpileMax <= 0
                        ? $t(L.StockpileMaxUnlimited)
                        : `${options.defaultStockpileMax}x`}
                  </div>
               </div>
               <input
                  type="range"
                  min={STOCKPILE_MAX_MIN}
                  max={STOCKPILE_MAX_MAX}
                  step="5"
                  value={options.defaultStockpileMax}
                  onChange={(e) => {
                     options.defaultStockpileMax = safeParseInt(e.target.value, 1);
                     notifyGameOptionsUpdate(options);
                  }}
               />
               <div className="sep10" />
               <div className="separator" />
               <div className="row mb5">
                  <div className="f1">{$t(L.DefaultElectrificationLevel)}</div>
                  <div className="text-strong">{options.defaultElectrificationLevel}</div>
               </div>
               <input
                  type="range"
                  min={0}
                  max={MAX_ELECTRIFICATION_LEVEL}
                  step="1"
                  value={options.defaultElectrificationLevel}
                  onChange={(e) => {
                     options.defaultElectrificationLevel = safeParseInt(e.target.value, 0);
                     notifyGameOptionsUpdate(options);
                  }}
               />
               <div className="sep10" />
               <div className="separator" />
               <ToggleComponent
                  title={$t(L.GreedyTransport)}
                  contentHTML={$t(L.GreedyTransportDescHTML)}
                  value={options.greedyTransport}
                  onValueChange={(value) => {
                     playClick();
                     options.greedyTransport = value;
                     notifyGameOptionsUpdate(options);
                  }}
               />
            </fieldset>
            <fieldset>
               <legend>{$t(L.Tutorial)}</legend>
               <ToggleComponent
                  title={$t(L.ShowTutorial)}
                  contentHTML=""
                  value={options.showTutorial}
                  onValueChange={(value) => {
                     playClick();
                     options.showTutorial = value;
                     notifyGameOptionsUpdate(options);
                  }}
               />
               <div className="separator" />
               <div className="table-view">
                  <table>
                     <thead>
                        <tr>
                           <th>{$t(L.TodoTabs)}</th>
                           <th className="text-right">{$t(L.EnableTodo)}</th>
                           <th className="text-right">{$t(L.PinTodo)}</th>
                        </tr>
                     </thead>
                     <tbody>
                        {jsxMapOf(Todo, (id, todo) => {
                           if (id.startsWith("S")) {
                              return null;
                           }
                           return (
                              <tr key={id}>
                                 <td>{todo.name()}</td>
                                 <td>
                                    <ToggleComponent
                                       title=""
                                       contentHTML=""
                                       value={!options.disabledTodos.has(id)}
                                       onValueChange={(value) => {
                                          playClick();
                                          if (value) {
                                             options.disabledTodos.delete(id);
                                          } else {
                                             options.disabledTodos.add(id);
                                          }
                                          notifyGameOptionsUpdate(options);
                                       }}
                                    />
                                 </td>
                                 <LazyTippy content={$t(L.PinTodoTooltip)}>
                                    <td>
                                       <ToggleComponent
                                          title=""
                                          contentHTML=""
                                          value={options.pinnedTodos.has(id)}
                                          onValueChange={(value) => {
                                             playClick();
                                             if (value) {
                                                options.pinnedTodos.add(id);
                                             } else {
                                                options.pinnedTodos.delete(id);
                                             }
                                             notifyGameOptionsUpdate(options);
                                          }}
                                       />
                                    </td>
                                 </LazyTippy>
                              </tr>
                           );
                        })}
                     </tbody>
                  </table>
               </div>
               <div className="separator" />
               <ToggleComponent
                  title={$t(L.ShowWonderPopup)}
                  contentHTML=""
                  value={options.showWonderPopup}
                  onValueChange={(value) => {
                     options.showWonderPopup = value;
                     notifyGameOptionsUpdate(options);
                  }}
               />
               <ToggleComponent
                  title={$t(L.ShowNaturalWonderPopup)}
                  contentHTML=""
                  value={options.showNaturalWonderPopup}
                  onValueChange={(value) => {
                     options.showNaturalWonderPopup = value;
                     notifyGameOptionsUpdate(options);
                  }}
               />
            </fieldset>
            <fieldset>
               <legend>{$t(L.ResourcePanelSections)}</legend>
               {ResourcePanelSections.map((section) => {
                  const label = ResourcePanelSectionLabels[section];
                  return (
                     <ToggleComponent
                        key={section}
                        title={label()}
                        contentHTML=""
                        value={!options.hideResourcePanelSections.has(section)}
                        onValueChange={(value) => {
                           playClick();
                           if (value) {
                              options.hideResourcePanelSections.delete(section);
                           } else {
                              options.hideResourcePanelSections.add(section);
                           }
                           notifyGameOptionsUpdate(options);
                        }}
                     />
                  );
               })}
            </fieldset>
            <fieldset>
               <legend>{$t(L.OfflineProduction)}</legend>
               <WarningComponent icon="info" className="mb10 text-small">
                  <RenderHTML
                     html={$t(L.OfflineProductionTimeDescHTML, {
                        time: formatHM(MAX_OFFLINE_PRODUCTION_SEC * 1000),
                     })}
                  />
               </WarningComponent>
               <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={options.offlineProductionPercent}
                  onChange={(e) => {
                     options.offlineProductionPercent = Number.parseFloat(e.target.value);
                     notifyGameOptionsUpdate(options);
                  }}
                  className="mh0"
               />
               <div className="sep5" />
               <div className="row">
                  <div>{$t(L.TimeWarp)}</div>
                  <div className="f1"></div>
                  <div>{$t(L.OfflineProduction)}</div>
               </div>
               <div className="separator"></div>
               <div className="row mt5">
                  <div className="f1">{$t(L.OfflineProductionTime)}</div>
                  <div className="text-strong">
                     {formatHM(options.offlineProductionPercent * MAX_OFFLINE_PRODUCTION_SEC * 1000)}
                  </div>
               </div>
               <div className="row mt5">
                  <div className="f1">{$t(L.TimeWarp)}</div>
                  <div className="text-strong">
                     {formatHM((1 - options.offlineProductionPercent) * MAX_OFFLINE_PRODUCTION_SEC * 1000)}
                  </div>
               </div>
            </fieldset>
            <fieldset>
               <legend>{$t(L.ResourceBar)}</legend>
               <div className="row">
                  <div className="f1">{$t(L.ResourceBarShowUncappedHappiness)}</div>
                  <div
                     onClick={() => {
                        playClick();
                        options.resourceBarShowUncappedHappiness = !options.resourceBarShowUncappedHappiness;
                        notifyGameOptionsUpdate(options);
                     }}
                     className="ml10 pointer"
                  >
                     {options.resourceBarShowUncappedHappiness ? (
                        <div className="m-icon text-green">toggle_on</div>
                     ) : (
                        <div className="m-icon text-grey">toggle_off</div>
                     )}
                  </div>
               </div>
            </fieldset>
            <fieldset>
               <legend>{$t(L.ExtraTileInfoType)}</legend>
               <RenderHTML className="f1 mb5" html={$t(L.ExtraTileInfoTypeDesc)} />
               <select
                  value={options.extraTileInfoType}
                  onChange={(e) => {
                     options.extraTileInfoType = e.target.value as ExtraTileInfoType;
                     notifyGameOptionsUpdate(options);
                  }}
                  className="w100"
               >
                  {jsxMapOf(ExtraTileInfoTypes, (type, name) => {
                     return (
                        <option key={type} value={type}>
                           {name()}
                        </option>
                     );
                  })}
               </select>
            </fieldset>
            <fieldset>
               <legend>{$t(L.PorcelainTower)}</legend>
               <ToggleComponent
                  title={$t(L.PorcelainTowerMaxPickPerRoll)}
                  contentHTML={$t(L.PorcelainTowerMaxPickPerRollDescHTML)}
                  value={options.porcelainTowerMaxPickPerRoll}
                  onValueChange={(value) => {
                     playClick();
                     options.porcelainTowerMaxPickPerRoll = value;
                     notifyGameOptionsUpdate(options);
                  }}
               />
            </fieldset>
            <fieldset>
               <legend>{$t(L.Sound)}</legend>
               <ChangeSoundComponent />
               {options.soundEffect ? (
                  <>
                     <div className="separator" />
                     <div className="row">
                        <div className="f1">{$t(L.MuteWhenBackgrounded)}</div>
                        <div
                           onClick={() => {
                              options.muteWhenBackgrounded = !options.muteWhenBackgrounded;
                              playClick();
                              notifyGameOptionsUpdate(options);
                           }}
                           className="ml10 pointer"
                        >
                           {options.muteWhenBackgrounded ? (
                              <div className="m-icon text-green">toggle_on</div>
                           ) : (
                              <div className="m-icon text-grey">toggle_off</div>
                           )}
                        </div>
                     </div>
                     <div className="row">
                        <div className="f1">{$t(L.TradeFillSound)}</div>
                        <div
                           onClick={() => {
                              options.tradeFilledSound = !options.tradeFilledSound;
                              playClick();
                              notifyGameOptionsUpdate(options);
                           }}
                           className="ml10 pointer"
                        >
                           {options.tradeFilledSound ? (
                              <div className="m-icon text-green">toggle_on</div>
                           ) : (
                              <div className="m-icon text-grey">toggle_off</div>
                           )}
                        </div>
                     </div>
                  </>
               ) : null}
            </fieldset>
            <fieldset>
               <legend>{$t(L.Chat)}</legend>
               <div className="row">
                  <div className="f1">{$t(L.ChatHideLatestMessage)}</div>
                  <div
                     onClick={() => {
                        playClick();
                        options.chatHideLatestMessage = !options.chatHideLatestMessage;
                        notifyGameOptionsUpdate(options);
                     }}
                     className="ml10 pointer"
                  >
                     {options.chatHideLatestMessage ? (
                        <div className="m-icon text-green">toggle_on</div>
                     ) : (
                        <div className="m-icon text-grey">toggle_off</div>
                     )}
                  </div>
               </div>
            </fieldset>
            <fieldset>
               <legend>{$t(L.Performance)}</legend>
               <ToggleComponent
                  title={$t(L.TransportPlanCache)}
                  contentHTML={$t(L.TransportPlanCacheDescHTML)}
                  value={options.enableTransportSourceCache}
                  onValueChange={(value) => {
                     playClick();
                     options.enableTransportSourceCache = value;
                     notifyGameOptionsUpdate(options);
                  }}
               />
               <div className="separator"></div>
               <div className="row">
                  <div className="f1">
                     <div>{$t(L.TransportPlanCacheTimeout)}</div>
                     {html(
                        $t(L.TransportPlanCacheTimeoutDescHTML, {
                           min: TransportSourceCacheTimeoutMin,
                           max: TransportSourceCacheTimeoutMax,
                        }),
                        "text-desc text-small",
                     )}
                  </div>
                  <input
                     className="text-right"
                     style={{ width: "6rem" }}
                     type="text"
                     defaultValue={options.transportSourceCacheTimeout}
                     onBlur={(e) => {
                        options.transportSourceCacheTimeout = clamp(
                           safeParseInt(e.target.value, 10),
                           TransportSourceCacheTimeoutMin,
                           TransportSourceCacheTimeoutMax,
                        );
                        e.target.value = String(options.transportSourceCacheTimeout);
                        notifyGameOptionsUpdate(options);
                     }}
                  />
               </div>
               <button
                  className="jcc w100 mt10"
                  onClick={() => {
                     playClick();
                     Planner.clear();
                  }}
               >
                  {$t(L.ClearTransportPlanCache)}
               </button>
               <RegenerateGreatPersonImagesButton />
            </fieldset>
            <fieldset>
               <legend>{$t(L.Miscellaneous)}</legend>
               <ToggleComponent
                  title={$t(L.RememberLastBuildRange)}
                  contentHTML={$t(
                     L.RememberTheLastSelectedBuildRangeAfterYouBuildInRangeTheValueIsRememberedDuringTheCurrentGameSession,
                  )}
                  value={options.rememberLastBuildRange}
                  onValueChange={(value) => {
                     options.rememberLastBuildRange = value;
                     notifyGameOptionsUpdate(options);
                  }}
               />
               <div className="sep10" />
               <ToggleComponent
                  title={$t(L.CarryOverWatchedResources)}
                  contentHTML={$t(
                     L.CarryOverWatchedResourcesIntoTheNextRunTheTabOnlyShowsAfterBuildingStatisticsOffice,
                  )}
                  value={options.carryOverWatchedResources}
                  onValueChange={(value) => {
                     options.carryOverWatchedResources = value;
                     notifyGameOptionsUpdate(options);
                  }}
               />
               <div className="sep10" />
               <ToggleComponent
                  title={$t(L.CarryOverWatchedTradeableResources)}
                  contentHTML={$t(
                     L.CarryOverWatchedTradeableResourcesIntoTheNextRunTheTabOnlyShowsAfterBuildingACaravansary,
                  )}
                  value={options.carryOverWatchedTradeable}
                  onValueChange={(value) => {
                     options.carryOverWatchedTradeable = value;
                     notifyGameOptionsUpdate(options);
                  }}
               />
            </fieldset>
            <fieldset>
               <legend>{$t(L.MirrorServer)}</legend>
               <ToggleComponent
                  title={$t(L.UseMirrorServer)}
                  contentHTML={$t(L.UseMirrorServerDescHTML)}
                  value={options.useMirrorServer}
                  onValueChange={(value) => {
                     options.useMirrorServer = value;
                     notifyGameOptionsUpdate(options);
                  }}
               />
            </fieldset>
            <fieldset>
               <legend>{$t(L.ServerBackup)}</legend>
               <div className="text-small text-desc">{html($t(L.ServerBackupDescHTMLV2))}</div>
               <div className="sep5" />
               <button
                  className="w100"
                  onClick={async () => {
                     playClick();
                     const options = getGameOptions();
                     await client.saveOptionsToServer({
                        ageWisdom: options.ageWisdom,
                        greatPeople: options.greatPeople,
                        timelessWisdom: options.timelessWisdom,
                     });
                     showHTMLToast($t(L.OperationSuccessful));
                  }}
               >
                  {$t(L.BackupToServer)}
               </button>
               <div className="sep5" />
               <button className="w100 text-red" onClick={() => recoverFromServer()}>
                  {$t(L.RecoverFromServer)}
               </button>
            </fieldset>
            {sizeOf(options.buildingDefaults) > 0 ? (
               <fieldset>
                  <legend>{$t(L.BuildingDefaults)}</legend>
                  <div className="table-view">
                     <table>
                        <tbody>
                           {keysOf(options.buildingDefaults)
                              .sort((a, b) =>
                                 Config.Building[a].name().localeCompare(Config.Building[b].name()),
                              )
                              .map((building) => {
                                 const value = options.buildingDefaults[building];
                                 return (
                                    <tr key={building}>
                                       <td>{Config.Building[building].name()}</td>
                                       <td>
                                          <TextWithHelp
                                             content={$t(L.BuildingDefaultsCount, { count: sizeOf(value) })}
                                          >
                                             {sizeOf(value)}
                                          </TextWithHelp>
                                       </td>
                                       <td style={{ width: 0 }}>
                                          <LazyTippy content={$t(L.BuildingDefaultsRemove)}>
                                             <div
                                                className="text-red m-icon small"
                                                onClick={() => {
                                                   delete options.buildingDefaults[building];
                                                   notifyGameOptionsUpdate();
                                                }}
                                             >
                                                delete
                                             </div>
                                          </LazyTippy>
                                       </td>
                                    </tr>
                                 );
                              })}
                        </tbody>
                     </table>
                  </div>
               </fieldset>
            ) : null}
         </div>
      </div>
   );
}

function RegenerateGreatPersonImagesButton(): React.ReactNode {
   const [ongoing, setOngoing] = useState(false);
   return (
      <LazyTippy content={$t(L.RegenerateGreatPersonPortraitsDesc)}>
         <button
            disabled={ongoing}
            className="jcc w100 mt5"
            onClick={async () => {
               playClick();
               setOngoing(true);
               await resolveIn(1, null);
               await regenerateGreatPersonImages();
               setOngoing(false);
            }}
         >
            {ongoing ? $t(L.Regenerating) : $t(L.RegenerateGreatPersonPortraits)}
         </button>
      </LazyTippy>
   );
}
