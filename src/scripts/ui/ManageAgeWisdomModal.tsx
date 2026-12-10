import { useState } from "react";
import type { GreatPerson } from "../../../shared/definitions/GreatPersonDefinitions";
import { Config } from "../../../shared/logic/Config";
import { notifyGameOptionsUpdate } from "../../../shared/logic/GameStateLogic";
import {
   getAgeWisdomUndoRefund,
   getGreatPeopleForWisdom,
   getMissingGreatPeopleForTimelessWisdom,
   getMissingGreatPeopleForWisdom,
   getTimelessWisdomUndoRefund,
   getTimelessWisdomUpgradeCost,
   getWisdomUpgradeCost,
   isEligibleForWisdom,
   undoAgeWisdom,
   undoTimelessWisdom,
} from "../../../shared/logic/RebirthLogic";
import { AccountLevel } from "../../../shared/utilities/Database";
import { forEach, keysOf, numberToRoman, safeAdd } from "../../../shared/utilities/Helper";
import { $t, L } from "../../../shared/utilities/i18n";
import { useGameOptions } from "../Global";
import { isOnlineUser } from "../rpc/RPCClient";
import { getColorCached } from "../utilities/CachedColor";
import { jsxMMapOf, jsxMapOf } from "../utilities/Helper";
import { Fonts } from "../visuals/Fonts";
import { playClick, playError, playLevelUp } from "../visuals/Sound";
import { hideModal, showModal } from "./GlobalModal";
import { LazyTippy } from "./LazyTippy";
import { ManagePermanentGreatPersonModal } from "./ManagePermanentGreatPersonModal";
import { RenderHTML } from "./RenderHTMLComponent";
import { AccountLevelComponent } from "./TextureSprites";
import { WarningComponent } from "./WarningComponent";

function wisdomRowStyle(color: string): React.CSSProperties {
   return {
      fontFamily: Fonts.OldTypefaces,
      borderColor: color,
      borderWidth: "2px",
      borderStyle: "solid",
      padding: "1rem",
      fontSize: "2rem",
      color: color,
      borderRadius: 5,
   };
}

function MissingShardsTooltip({ missing }: { missing: Map<GreatPerson, number> }): React.ReactNode {
   return (
      <div>
         <div className="text-strong">{$t(L.AgeWisdomNeedMoreGreatPeopleShards)}</div>
         {jsxMMapOf(missing, (gp, amount, index) => {
            return (
               <span key={gp}>
                  {Config.GreatPerson[gp].name()}: {amount}
                  {index < missing.size - 1 ? ", " : ""}
               </span>
            );
         })}
      </div>
   );
}

function getUndoTooltip(
   gps: GreatPerson[],
   getRefund: (gp: GreatPerson) => number,
   format: (amount: number) => string,
): string {
   const count = new Map<number, number>();
   const refunds = gps.map((gp) => {
      const amount = getRefund(gp);
      count.set(amount, (count.get(amount) ?? 0) + 1);
      return [gp, amount] as const;
   });
   let common = 0;
   let commonCount = 0;
   count.forEach((c, amount) => {
      if (c > commonCount) {
         common = amount;
         commonCount = c;
      }
   });
   // Fibonacci is on his own cost curve, so his refund can differ from everyone else's
   const exceptions = refunds
      .filter(([_, amount]) => amount !== common)
      .map(([gp, amount]) => `${Config.GreatPerson[gp].name()}: ${amount}`);
   return exceptions.length > 0 ? `${format(common)} (${exceptions.join(", ")})` : format(common);
}

function WisdomUndoButton({
   className,
   level,
   tooltip,
   onUndo,
}: {
   className?: string;
   level: number;
   tooltip: string;
   onUndo: () => boolean;
}): React.ReactNode {
   let content: string | null = tooltip;
   if (!isOnlineUser()) {
      content = $t(L.FeatureRequireQuaestorOrAbove);
   } else if (level <= 0) {
      content = null;
   }
   return (
      <button
         className={className}
         disabled={!isOnlineUser() || level <= 0}
         onClick={() => {
            if (!isOnlineUser() || !onUndo()) {
               playError();
               return;
            }
            playClick();
            notifyGameOptionsUpdate();
         }}
      >
         <LazyTippy disabled={content === null} content={content}>
            <div>{$t(L.Undo)}</div>
         </LazyTippy>
      </button>
   );
}

export function ManageAgeWisdomModal(): React.ReactNode {
   const options = useGameOptions();
   const [showWarning, setShowWarning] = useState(!isOnlineUser());
   const timelessWisdomMissing = getMissingGreatPeopleForTimelessWisdom(options);
   return (
      <div className="window modal-window" style={{ width: "70rem" }}>
         <div className="title-bar">
            <div className="title-bar-text">{$t(L.ManageAgeWisdom)}</div>
            <div className="title-bar-controls">
               <button onClick={hideModal} aria-label="Close"></button>
            </div>
         </div>
         <div className="window-body">
            <button
               className="row mb10 w100"
               onClick={() => {
                  playClick();
                  showModal(<ManagePermanentGreatPersonModal adaptiveOnly={false} />);
               }}
            >
               <div className="m-icon" style={{ margin: "0 0.5rem 0 -0.5rem", fontSize: "1.8rem" }}>
                  arrow_back
               </div>
               <div className="f1">{$t(L.ManagePermanentGreatPeople)}</div>
            </button>
            <WarningComponent icon="info" className="text-small mb10">
               <RenderHTML html={$t(L.AgeWisdomDescHTML)} />
               <RenderHTML html={$t(L.TimelessWisdomDescHTML)} className="mt5" />
            </WarningComponent>
            {showWarning ? (
               <div className="inset-shallow white" style={{ padding: "5rem 2rem" }}>
                  <div className="row jcc">
                     <AccountLevelComponent level={AccountLevel.Tribune} scale={0.5} />
                     <div className="mh10 m-icon text-desc" style={{ fontSize: "3.6rem" }}>
                        east
                     </div>
                     <AccountLevelComponent level={AccountLevel.Quaestor} scale={0.5} />
                  </div>
                  <RenderHTML
                     html={$t(L.AgeWisdomUpgradeWarningHTMLV4)}
                     className="text-desc mt10 text-center"
                     style={{ fontSize: "1.6rem" }}
                  />
                  <div className="row cc mt10">
                     <button onClick={() => setShowWarning(false)}>{$t(L.Acknowledge)}</button>
                  </div>
               </div>
            ) : (
               <div className="inset-shallow white" style={{ maxHeight: "50vh", overflowY: "auto" }}>
                  <div
                     style={{
                        margin: "1rem",
                        display: "grid",
                        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                        gap: "1rem",
                     }}
                  >
                     {jsxMapOf(Config.TechAge, (age, def) => {
                        if (def.idx === 0) {
                           return null;
                        }
                        const wisdomLevel = options.ageWisdom[age] ?? 0;
                        const color = getColorCached(def.color).toHex();
                        const missing = getMissingGreatPeopleForWisdom(age);
                        return (
                           <div key={age} style={wisdomRowStyle(color)}>
                              <div className="row">
                                 <div>
                                    ({numberToRoman(def.idx + 1)}) {def.name()}
                                 </div>
                                 <div className="f1"></div>
                                 <div>{$t(L.LevelX, { level: wisdomLevel })}</div>
                              </div>
                              <div className="row mt10">
                                 <button
                                    className="f1 text-strong"
                                    disabled={missing.size > 0}
                                    onClick={() => {
                                       const missing = getMissingGreatPeopleForWisdom(age);
                                       if (missing.size > 0) {
                                          playError();
                                          return;
                                       }
                                       playLevelUp();
                                       getGreatPeopleForWisdom(age).forEach((gp) => {
                                          const inv = options.greatPeople[gp];
                                          if (inv) {
                                             inv.amount -= getWisdomUpgradeCost(gp);
                                          }
                                       });
                                       safeAdd(options.ageWisdom, age, 1);
                                       notifyGameOptionsUpdate();
                                    }}
                                 >
                                    <LazyTippy
                                       disabled={missing.size <= 0}
                                       content={<MissingShardsTooltip missing={missing} />}
                                    >
                                       <div>{$t(L.Upgrade)}</div>
                                    </LazyTippy>
                                 </button>
                                 <WisdomUndoButton
                                    className="f1"
                                    level={wisdomLevel}
                                    tooltip={getUndoTooltip(
                                       getGreatPeopleForWisdom(age),
                                       (gp) => getAgeWisdomUndoRefund(gp, options),
                                       (amount) => $t(L.AgeWisdomUndo, { age: def.name(), amount }),
                                    )}
                                    onUndo={() => undoAgeWisdom(age, options)}
                                 />
                              </div>
                           </div>
                        );
                     })}
                  </div>
                  <div className="m10" style={wisdomRowStyle("#333")}>
                     <div className="row g5">
                        <div className="m-icon">auto_awesome</div>
                        <div className="f1">{$t(L.TimelessWisdom)}</div>
                        <div>{$t(L.LevelX, { level: options.timelessWisdom })}</div>
                     </div>
                     <div className="row mt10">
                        <button
                           className="f1 text-strong"
                           disabled={timelessWisdomMissing.size > 0}
                           onClick={() => {
                              if (getMissingGreatPeopleForTimelessWisdom(options).size > 0) {
                                 playError();
                                 return;
                              }
                              playLevelUp();
                              forEach(Config.GreatPerson, (gp) => {
                                 const inv = options.greatPeople[gp];
                                 if (inv && isEligibleForWisdom(gp)) {
                                    inv.amount -= getTimelessWisdomUpgradeCost(gp, options);
                                 }
                              });
                              options.timelessWisdom++;
                              notifyGameOptionsUpdate();
                           }}
                        >
                           <LazyTippy
                              disabled={timelessWisdomMissing.size <= 0}
                              interactive
                              appendTo={document.body}
                              content={<MissingShardsTooltip missing={timelessWisdomMissing} />}
                           >
                              <div>{$t(L.Upgrade)}</div>
                           </LazyTippy>
                        </button>
                        <WisdomUndoButton
                           className="f1"
                           level={options.timelessWisdom}
                           tooltip={getUndoTooltip(
                              keysOf(Config.GreatPerson).filter(isEligibleForWisdom),
                              (gp) => getTimelessWisdomUndoRefund(gp, options),
                              (amount) => $t(L.TimelessWisdomUndo, { amount }),
                           )}
                           onUndo={() => undoTimelessWisdom(options)}
                        />
                     </div>
                  </div>
               </div>
            )}
         </div>
      </div>
   );
}
