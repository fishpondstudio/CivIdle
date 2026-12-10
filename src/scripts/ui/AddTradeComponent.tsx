import { useState } from "react";
import { NoPrice, NoStorage, type Material } from "../../../shared/definitions/MaterialDefinitions";
import { Config } from "../../../shared/logic/Config";
import { DISABLE_PLAYER_TRADES } from "../../../shared/logic/Constants";
import type { GameState } from "../../../shared/logic/GameState";
import { getGameState, notifyGameOptionsUpdate } from "../../../shared/logic/GameStateLogic";
import { unlockedResources } from "../../../shared/logic/IntraTickCache";
import {
   getBuyAmountRange,
   getMaxActiveTrades,
   getUserTradePriceRange,
   isTradePriceInRange,
   isTradeRequestWellFormed,
   updateTradeAmount,
} from "../../../shared/logic/PlayerTradeLogic";
import { combineResources, deductResourceFrom } from "../../../shared/logic/ResourceLogic";
import { Tick } from "../../../shared/logic/TickLogic";
import type { IAddTradeRequest } from "../../../shared/utilities/Database";
import {
   cls,
   formatPercent,
   isNullOrUndefined,
   isOwnKey,
   keysOf,
   safeParseInt,
   uuid4,
} from "../../../shared/utilities/Helper";
import { $t, L } from "../../../shared/utilities/i18n";
import { useGameOptions } from "../Global";
import { client, useTrades, useUser } from "../rpc/RPCClient";
import { playClick, playError, playKaching } from "../visuals/Sound";
import { showHTMLToast, showToast } from "./GlobalModal";
import { FormatNumber } from "./HelperComponents";
import { LazyTippy } from "./LazyTippy";

const INPUT_WIDTH = "10rem";

export function AddTradeComponent({ gameState }: { gameState: GameState }): React.ReactNode {
   const [showTrade, setShowTrade] = useState(false);
   if (showTrade) {
      return (
         <AddTradeFormComponent
            hideModal={() => {}}
            onCancel={() => setShowTrade(false)}
            gameState={gameState}
         />
      );
   }
   return <AddTradeButtonComponent onClick={() => setShowTrade(true)} />;
}

export function AddTradeFormComponent({
   gameState,
   onCancel,
   hideModal,
}: { gameState: GameState; onCancel: () => void; hideModal: () => void }): React.ReactNode {
   const user = useUser();
   const trades = useTrades();
   const options = useGameOptions();
   const enabled =
      !isNullOrUndefined(user) &&
      trades.filter((t) => t.fromId === user.userId).length < getMaxActiveTrades(user);
   const buyResources = keysOf(unlockedResources(gameState, "Koti")).filter(
      (r) => !NoStorage[r] && !NoPrice[r],
   );
   const availableResources = combineResources(
      Array.from(Tick.current.playerTradeBuildings.values()).map((m) => m.resources),
   );
   const sellResources = keysOf(availableResources);
   const [trade, setTrade] = useState<IAddTradeRequest>({
      buyResource: buyResources[0],
      buyAmount: 0,
      sellResource: sellResources[0],
      sellAmount: 0,
   });
   const [targetPercentage, setTargetPercentage] = useState<number | null>(null);
   const percentage = getUserTradePriceRange(user);
   const buyAmountRange = getBuyAmountRange(trade, getUserTradePriceRange(user));

   function isTradeValid(trade: IAddTradeRequest): boolean {
      // Known and different resources, finite amounts, buyAmount >= 1 and sellAmount > 0. All the checks
      // here are written so that NaN can never pass
      if (!isTradeRequestWellFormed(trade)) {
         return false;
      }
      if (!isTradePriceInRange(trade, percentage)) {
         return false;
      }
      return trade.sellAmount <= (availableResources[trade.sellResource] ?? 0);
   }

   return (
      <>
         <div className="text-strong mb5 row g10">
            <div className="f1">{$t(L.LockTradeProfit)}</div>
            {targetPercentage !== null && (
               <>
                  <div>{formatPercent(targetPercentage)}</div>
                  <button style={{ padding: "0 0.5rem" }} onClick={() => setTargetPercentage(null)}>
                     <div className="m-icon small">refresh</div>
                  </button>
               </>
            )}
         </div>
         {targetPercentage !== null && (
            <input
               style={{ marginBottom: "1rem" }}
               type="range"
               min={-percentage}
               max={percentage}
               step={0.001}
               value={targetPercentage}
               onChange={(e) => {
                  const pct = Number(e.target.value);
                  setTargetPercentage(pct);
                  if (trade.buyAmount !== 0) {
                     setTrade(updateTradeAmount({ ...trade }, "sellAmount", pct));
                  } else {
                     setTrade(updateTradeAmount({ ...trade }, "buyAmount", pct));
                  }
               }}
            />
         )}
         <div className="row">
            {[-percentage, -percentage / 2, 0, percentage / 2, percentage].map((pct) => {
               return (
                  <button
                     className={cls(
                        pct === 0 ? "f2" : "f1",
                        targetPercentage === pct ? "active text-strong" : null,
                     )}
                     key={pct}
                     onClick={() => {
                        if (targetPercentage === pct) {
                           setTargetPercentage(null);
                        } else {
                           setTargetPercentage(pct);
                           if (trade.buyAmount !== 0) {
                              setTrade(updateTradeAmount({ ...trade }, "sellAmount", pct));
                           } else {
                              setTrade(updateTradeAmount({ ...trade }, "buyAmount", pct));
                           }
                        }
                     }}
                  >
                     {formatPercent(pct)}
                  </button>
               );
            })}
         </div>
         <div className="separator" style={{ margin: "0.8rem -0.8rem" }} />
         <div className="text-strong mb5">{$t(L.PlayerTradeIOffer)}</div>
         <div className="row">
            <select
               className="f1 mr10"
               value={trade.sellResource}
               onChange={(e) => {
                  if (isOwnKey(Config.Material, e.target.value)) {
                     setTrade(
                        updateTradeAmount(
                           { ...trade, sellResource: e.target.value as Material },
                           "sellAmount",
                           targetPercentage,
                        ),
                     );
                  }
               }}
            >
               {sellResources
                  .sort((a, b) => {
                     return Config.Material[a].name().localeCompare(Config.Material[b].name());
                  })
                  .map((res) => (
                     <option key={res} value={res}>
                        {Config.Material[res].name()}
                     </option>
                  ))}
            </select>
            <input
               style={{ width: INPUT_WIDTH }}
               className="text-right"
               type="text"
               value={trade.sellAmount}
               onChange={(e) =>
                  setTrade(
                     updateTradeAmount(
                        { ...trade, sellAmount: safeParseInt(e.target.value) },
                        "buyAmount",
                        targetPercentage,
                     ),
                  )
               }
            />
         </div>
         <div className="mt5 row text-desc text-small">
            <div className="f1">
               0 ~ <FormatNumber value={availableResources[trade.sellResource] ?? 0} />
            </div>
            {[0.1, 0.25, 0.5, 1].map((pct) => {
               return (
                  <div
                     key={pct}
                     className="text-link text-strong ml10"
                     onClick={() =>
                        setTrade(
                           updateTradeAmount(
                              {
                                 ...trade,
                                 sellAmount: Math.floor((availableResources[trade.sellResource] ?? 0) * pct),
                              },
                              "buyAmount",
                              targetPercentage,
                           ),
                        )
                     }
                  >
                     {formatPercent(pct)}
                  </div>
               );
            })}
         </div>
         <div className="separator" style={{ margin: "0.8rem -0.8rem" }} />
         <div className="text-strong mb5">{$t(L.PlayerTradeIWant)}</div>
         <div className="row">
            <select
               className="f1 mr10"
               value={trade.buyResource}
               onChange={(e) => {
                  if (isOwnKey(Config.Material, e.target.value)) {
                     setTrade(
                        updateTradeAmount(
                           { ...trade, buyResource: e.target.value as Material },
                           "buyAmount",
                           targetPercentage,
                        ),
                     );
                  }
               }}
            >
               {buyResources
                  .sort((a, b) => {
                     return Config.Material[a].name().localeCompare(Config.Material[b].name());
                  })
                  .map((res) => (
                     <option key={res} value={res}>
                        {Config.Material[res].name()}
                     </option>
                  ))}
            </select>
            <input
               style={{ width: INPUT_WIDTH }}
               className="text-right"
               type="text"
               value={trade.buyAmount}
               onChange={(e) =>
                  setTrade(
                     updateTradeAmount(
                        { ...trade, buyAmount: safeParseInt(e.target.value) },
                        "sellAmount",
                        targetPercentage,
                     ),
                  )
               }
            />
         </div>
         <div className="row text-desc text-small mt5">
            <FormatNumber value={buyAmountRange.min} /> ~ <FormatNumber value={buyAmountRange.max} />
         </div>
         <div className="row mt5">
            <div className="f1">{$t(L.KeepTheWindowOpenAfterPlacingTrade)}</div>
            <div
               className="pointer"
               onClick={() => {
                  playClick();
                  options.keepNewTradeWindowOpen = !options.keepNewTradeWindowOpen;
                  notifyGameOptionsUpdate(options);
               }}
            >
               {options.keepNewTradeWindowOpen ? (
                  <div className="m-icon text-green">toggle_on</div>
               ) : (
                  <div className="m-icon text-grey">toggle_off</div>
               )}
            </div>
         </div>
         <div className="sep10" />
         <div className="row">
            <button
               className="row f1 jcc"
               onClick={() => {
                  onCancel();
               }}
            >
               {$t(L.PlayerTradeAddTradeCancel)}
            </button>
            <button
               className="row f1 jcc"
               disabled={!isTradeValid(trade) || !enabled}
               onClick={async () => {
                  if (
                     !isTradeValid(trade) ||
                     !enabled ||
                     (availableResources[trade.sellResource] ?? 0) < trade.sellAmount
                  ) {
                     playError();
                     showHTMLToast($t(L.OperationNotAllowedError));
                     return;
                  }
                  // Note: we deduct the resources first otherwise resource can go negative if a player
                  // clicks really fast. If the trade fails, we refund the player
                  const transaction = deductResourceFrom(
                     trade.sellResource,
                     trade.sellAmount,
                     Array.from(Tick.current.playerTradeBuildings.keys()),
                     gameState,
                  );
                  // The deduction might not be 100% successful, we need to correct the actual amount
                  // based on the result! Note: this builds a new request, `trade` is React state and must
                  // not be changed in place
                  const deducted = transaction.amount / trade.sellAmount;
                  const request: IAddTradeRequest = {
                     ...trade,
                     sellAmount: trade.sellAmount * deducted,
                     buyAmount: trade.buyAmount * deducted,
                  };
                  if (!isTradeRequestWellFormed(request)) {
                     transaction.rollback();
                     playError();
                     showHTMLToast($t(L.OperationNotAllowedError));
                     return;
                  }
                  try {
                     await client.addTrade(request);
                  } catch (error) {
                     // Only a failure of the trade itself is refunded
                     transaction.rollback();
                     playError();
                     showToast(error);
                     return;
                  }
                  // From here on the trade is live on the server. Whatever fails below must NOT refund
                  // the resources, otherwise the player keeps both the goods and the trade
                  try {
                     const token = uuid4();
                     await client.updateGameId(token);
                     getGameState().id = token;
                  } catch (error) {
                     console.error(error);
                  }
                  playKaching();
                  showHTMLToast($t(L.PlayerTradeAddSuccess));
                  if (!options.keepNewTradeWindowOpen) {
                     hideModal();
                  }
               }}
            >
               <div className="m-icon small">shopping_cart</div>
               <div className="text-strong">{$t(L.PlayerTradePlaceTrade)}</div>
            </button>
         </div>
      </>
   );
}

export function AddTradeButtonComponent({ onClick }: { onClick: () => void }): React.ReactNode {
   const user = useUser();
   const trades = useTrades();
   const enabled =
      !isNullOrUndefined(user) &&
      trades.filter((t) => t.fromId === user.userId).length < getMaxActiveTrades(user);
   let disabledReason: string | null = null;
   if (DISABLE_PLAYER_TRADES) {
      disabledReason = $t(L.PlayerTradeDisabledBeta);
   } else if (!enabled) {
      disabledReason = $t(L.PlayerTradeMaxTradeExceeded);
   }
   return (
      <button
         className="row f1 jcc"
         onClick={() => {
            if (disabledReason) {
               playError();
            } else {
               onClick();
            }
         }}
         disabled={!!disabledReason}
      >
         <div className="m-icon small">add_circle</div>
         <LazyTippy content={disabledReason} disabled={!disabledReason}>
            <div className="f1">{$t(L.PlayerTradeNewTrade)}</div>
         </LazyTippy>
      </button>
   );
}
