import { useState } from "react";
import type { GreatPerson } from "../../../shared/definitions/GreatPersonDefinitions";
import type { TechAge } from "../../../shared/definitions/TechDefinitions";
import { Config } from "../../../shared/logic/Config";
import type { GameOptions } from "../../../shared/logic/GameState";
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
   undoAllWisdom,
   undoTimelessWisdom,
   upgradeAllAgeWisdom,
} from "../../../shared/logic/RebirthLogic";
import { AccountLevel } from "../../../shared/utilities/Database";
import { forEach, keysOf, numberToRoman, safeAdd } from "../../../shared/utilities/Helper";
import { $t, L } from "../../../shared/utilities/i18n";
import { useGameOptions } from "../Global";
import { isOnlineUser } from "../rpc/RPCClient";
import { jsxMMapOf } from "../utilities/Helper";
import { Fonts } from "../visuals/Fonts";
import { playClick, playError, playLevelUp } from "../visuals/Sound";
import { hideModal, showModal } from "./GlobalModal";
import { LazyTippy } from "./LazyTippy";
import { ManagePermanentGreatPersonModal } from "./ManagePermanentGreatPersonModal";
import { RenderHTML } from "./RenderHTMLComponent";
import { AccountLevelComponent } from "./TextureSprites";

const TimelessWisdomColor = "#b8860b";
const TimelessWisdomTextColor = "#7a5300";

const IconStyle: React.CSSProperties = {
   display: "flex",
   justifyContent: "center",
   fontFamily: Fonts.OldTypefaces,
   fontSize: "2.4rem",
   lineHeight: "1",
   padding: "0.5rem 0",
};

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

function formatPerPersonAmount(
   gps: GreatPerson[],
   getAmount: (gp: GreatPerson) => number,
   format: (amount: number) => string,
): string {
   const count = new Map<number, number>();
   const amounts = gps.map((gp) => {
      const amount = getAmount(gp);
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
   // Fibonacci is on his own cost curve, so his amount can differ from everyone else's
   const exceptions = amounts
      .filter(([_, amount]) => amount !== common)
      .map(([gp, amount]) => `${Config.GreatPerson[gp].name()}: ${amount}`);
   return exceptions.length > 0 ? `${format(common)} (${exceptions.join(", ")})` : format(common);
}

function WisdomStatusIcon({ missing }: { missing: Map<GreatPerson, number> }): React.ReactNode {
   if (missing.size > 0) {
      return (
         <LazyTippy interactive appendTo={document.body} content={<MissingShardsTooltip missing={missing} />}>
            <div className="m-icon text-orange">error</div>
         </LazyTippy>
      );
   }
   return <div className="m-icon text-green">check_circle</div>;
}

function WisdomUpgradeButton({
   ready,
   total,
   onUpgrade,
}: {
   ready: number;
   total: number;
   onUpgrade: () => void;
}): React.ReactNode {
   return (
      <button className="w100 row text-strong" disabled={ready < total} onClick={onUpgrade}>
         <div className="m-icon" style={{ margin: "0 0.5rem 0 -0.5rem", fontSize: "1.8rem" }}>
            input_circle
         </div>
         <div className="f1 text-right">
            {ready}/{total}
         </div>
      </button>
   );
}

function WisdomUndoButton({
   level,
   tooltip,
   onUndo,
}: {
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
         style={{ padding: "0 0.3rem" }}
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
            <div className="m-icon" style={{ fontSize: "2rem" }}>
               undo
            </div>
         </LazyTippy>
      </button>
   );
}

function AgeWisdomRow({ age, options }: { age: TechAge; options: GameOptions }): React.ReactNode {
   const def = Config.TechAge[age];
   const level = options.ageWisdom[age] ?? 0;
   const gps = getGreatPeopleForWisdom(age);
   const missing = getMissingGreatPeopleForWisdom(age);
   return (
      <tr>
         <td>
            <div style={IconStyle}>{numberToRoman(def.idx + 1)}</div>
         </td>
         <td>
            <div className="text-strong">{def.name()}</div>
         </td>
         <td className="text-center">{numberToRoman(level)}</td>
         <td>
            <LazyTippy content={gps.map((gp) => Config.GreatPerson[gp].name()).join(", ")}>
               <span>{$t(L.AgeWisdomLevelsToEligibleGreatPeople, { level, count: gps.length })}</span>
            </LazyTippy>
         </td>
         <td className="text-center">
            <WisdomStatusIcon missing={missing} />
         </td>
         <td>
            <WisdomUpgradeButton
               ready={gps.length - missing.size}
               total={gps.length}
               onUpgrade={() => {
                  if (getMissingGreatPeopleForWisdom(age).size > 0) {
                     playError();
                     return;
                  }
                  playLevelUp();
                  gps.forEach((gp) => {
                     const inv = options.greatPeople[gp];
                     if (inv) {
                        inv.amount -= getWisdomUpgradeCost(gp);
                     }
                  });
                  safeAdd(options.ageWisdom, age, 1);
                  notifyGameOptionsUpdate();
               }}
            />
         </td>
         <td className="text-center">
            <WisdomUndoButton
               level={level}
               tooltip={formatPerPersonAmount(
                  gps,
                  (gp) => getAgeWisdomUndoRefund(gp, options),
                  (amount) => $t(L.AgeWisdomUndo, { age: def.name(), amount }),
               )}
               onUndo={() => undoAgeWisdom(age, options)}
            />
         </td>
      </tr>
   );
}

function TimelessWisdomRow({ options }: { options: GameOptions }): React.ReactNode {
   const level = options.timelessWisdom;
   const gps = keysOf(Config.GreatPerson).filter(isEligibleForWisdom);
   const missing = getMissingGreatPeopleForTimelessWisdom(options);
   return (
      <tr
         style={{
            background: "#fdf3d8",
            borderTop: `2px solid ${TimelessWisdomColor}`,
            color: TimelessWisdomTextColor,
         }}
      >
         <td>
            <div style={IconStyle}>
               <div className="m-icon">auto_awesome</div>
            </div>
         </td>
         <td>
            <div className="text-strong">{$t(L.TimelessWisdom)}</div>
         </td>
         <td className="text-center">{numberToRoman(level)}</td>
         <td>
            <LazyTippy
               interactive
               appendTo={document.body}
               content={<div>{gps.map((gp) => Config.GreatPerson[gp].name()).join(", ")}</div>}
            >
               <span>{$t(L.TimelessWisdomLevelsToAllAgeWisdom, { level })}</span>
            </LazyTippy>
         </td>
         <td className="text-center">
            <WisdomStatusIcon missing={missing} />
         </td>
         <td>
            <WisdomUpgradeButton
               ready={gps.length - missing.size}
               total={gps.length}
               onUpgrade={() => {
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
            />
         </td>
         <td className="text-center">
            <WisdomUndoButton
               level={level}
               tooltip={formatPerPersonAmount(
                  gps,
                  (gp) => getTimelessWisdomUndoRefund(gp, options),
                  (amount) => $t(L.TimelessWisdomUndo, { amount }),
               )}
               onUndo={() => undoTimelessWisdom(options)}
            />
         </td>
      </tr>
   );
}

export function ManageAgeWisdomModal(): React.ReactNode {
   const options = useGameOptions();
   const [showWarning, setShowWarning] = useState(!isOnlineUser());
   const ages = keysOf(Config.TechAge).filter((age) => Config.TechAge[age].idx > 0);
   const canUpgradeAll = ages.some(
      (age) => getGreatPeopleForWisdom(age).length > 0 && getMissingGreatPeopleForWisdom(age).size === 0,
   );
   const canUndoAll = options.timelessWisdom > 0 || ages.some((age) => (options.ageWisdom[age] ?? 0) > 0);
   return (
      <div className="window modal-window" style={{ width: "80rem" }}>
         <div className="title-bar">
            <div className="title-bar-text">{$t(L.ManageAgeWisdom)}</div>
            <div className="title-bar-controls">
               <button onClick={hideModal} aria-label="Close"></button>
            </div>
         </div>
         <div className="window-body">
            <div className="row mb10">
               <button
                  className="row"
                  onClick={() => {
                     playClick();
                     showModal(<ManagePermanentGreatPersonModal adaptiveOnly={false} />);
                  }}
               >
                  <div className="m-icon" style={{ margin: "0 0.5rem 0 -0.5rem", fontSize: "1.8rem" }}>
                     arrow_back
                  </div>
                  <div>{$t(L.PermanentGreatPeople)}</div>
               </button>
               <div className="f1"></div>
               <LazyTippy content={$t(L.UpgradeAllAgeWisdomTooltip)}>
                  <button
                     disabled={showWarning || !canUpgradeAll}
                     onClick={() => {
                        if (showWarning || !upgradeAllAgeWisdom(options)) {
                           playError();
                           return;
                        }
                        playClick();
                        notifyGameOptionsUpdate(options);
                     }}
                  >
                     {$t(L.UpgradeAll)}
                  </button>
               </LazyTippy>
               <LazyTippy
                  content={isOnlineUser() ? $t(L.UndoAllWisdomTooltip) : $t(L.FeatureRequireQuaestorOrAbove)}
               >
                  <button
                     disabled={!isOnlineUser() || !canUndoAll}
                     onClick={() => {
                        if (!isOnlineUser() || !undoAllWisdom(options)) {
                           playError();
                           return;
                        }
                        playClick();
                        notifyGameOptionsUpdate(options);
                     }}
                  >
                     {$t(L.UndoAll)}
                  </button>
               </LazyTippy>
            </div>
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
               <div className="table-view sticky-header" style={{ maxHeight: "60vh" }}>
                  <table>
                     <thead>
                        <tr>
                           <th></th>
                           <th>{$t(L.GreatPeopleName)}</th>
                           <th className="text-center">{$t(L.Level)}</th>
                           <th></th>
                           <th></th>
                           <th className="text-center">{$t(L.Upgrade)}</th>
                           <th></th>
                        </tr>
                     </thead>
                     <tbody>
                        {ages.map((age) => (
                           <AgeWisdomRow key={age} age={age} options={options} />
                        ))}
                        <TimelessWisdomRow options={options} />
                     </tbody>
                  </table>
               </div>
            )}
         </div>
      </div>
   );
}
