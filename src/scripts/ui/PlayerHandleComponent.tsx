import classNames from "classnames";
import { useEffect, useState } from "react";
import { Config } from "../../../shared/logic/Config";
import { SUPPORTER_PACK_URL, TRIBUNE_TRADE_VALUE_PER_MINUTE } from "../../../shared/logic/Constants";
import { RankUpFlags } from "../../../shared/logic/GameState";
import { getGameOptions, getGameState } from "../../../shared/logic/GameStateLogic";
import {
   getRebirthGreatPeopleCount,
   getTribuneUpgradeMaxLevel,
   upgradeAllUpgradeablePermanentGreatPeople,
} from "../../../shared/logic/RebirthLogic";
import {
   AccountLevel,
   AccountLevelGreatPeopleLevel,
   AccountLevelMaxActiveTrades,
   AccountLevelMaxTariffRate,
   AccountLevelPlayTime,
   AccountLevelTileCount,
   AccountLevelTradePriceRange,
   TradeTileReservationDays,
   UserAttributes,
   UserColorsMapping,
} from "../../../shared/utilities/Database";
import {
   HOUR,
   SECOND,
   cls,
   forEach,
   formatHM,
   formatPercent,
   hasFlag,
   sizeOf,
   uuid4,
} from "../../../shared/utilities/Helper";
import { $t, L } from "../../../shared/utilities/i18n";
import { resetToCity, saveGame } from "../Global";
import { AccountLevelNames } from "../logic/AccountLevel";
import { useEligibleAccountRank } from "../logic/ClientUpdate";
import { client, useUser } from "../rpc/RPCClient";
import { getCountryName } from "../utilities/CountryCode";
import { openUrl } from "../utilities/Platform";
import { playClick, playError, playLevelUp } from "../visuals/Sound";
import { AccountRankUpModal } from "./AccountRankUpModal";
import { AlertModal } from "./AlertModal";
import { ChangePlayerHandleModal } from "./ChangePlayerHandleModal";
import { ConfirmModal } from "./ConfirmModal";
import { showModal, showToast } from "./GlobalModal";
import { FormatNumber } from "./HelperComponents";
import { LazyTippy } from "./LazyTippy";
import { MobileSupporterPackComponent } from "./MobileSupporterPackComponent";
import { RenderHTML, html } from "./RenderHTMLComponent";
import { TextWithHelp } from "./TextWithHelpComponent";
import { AccountLevelComponent, MiscTextureComponent, PlayerFlagComponent } from "./TextureSprites";
import { getUserFont } from "./UserFont";
import { WarningComponent } from "./WarningComponent";

let _playTime = 0;

export function PlayerHandleComponent() {
   const user = useUser();
   const eligibleRank = useEligibleAccountRank();
   const accountLevel = user?.level ?? AccountLevel.Tribune;
   const [playTime, setPlayTime] = useState(_playTime);
   useEffect(() => {
      if (_playTime > 0) {
         return;
      }
      client.getPlayTime().then((time) => {
         _playTime = time * SECOND;
         setPlayTime(_playTime);
      });
   }, []);
   return (
      <fieldset>
         <legend>{$t(L.PlayerHandle)}</legend>
         {hasFlag(user?.attr ?? UserAttributes.None, UserAttributes.TribuneOnly) ? (
            <WarningComponent
               icon="error"
               className="mb10"
               onClick={() =>
                  openUrl("https://steamcommunity.com/app/2181940/discussions/0/6629936675071563255/")
               }
            >
               <RenderHTML className="text-small" html={$t(L.AntiCheatFailure)} />
            </WarningComponent>
         ) : null}
         {user == null ? (
            <div className="text-strong">{$t(L.PlayerHandleOffline)}</div>
         ) : (
            <>
               {!hasFlag(user.attr, UserAttributes.DLC1) && playTime >= 100 * HOUR && (
                  <WarningComponent
                     icon="info"
                     className="mb10 text-small"
                     onClick={() => {
                        playClick();
                        openUrl(SUPPORTER_PACK_URL);
                     }}
                  >
                     {html($t(L.SupporterPackReminder, { time: formatHM(playTime) }))}
                  </WarningComponent>
               )}
               {eligibleRank > user.level ? (
                  <WarningComponent
                     icon="info"
                     className="mb10 text-small text-strong"
                     onClick={() => {
                        playClick();
                        showModal(<AccountRankUpModal rank={eligibleRank} user={user} />);
                     }}
                  >
                     {$t(L.AccountRankUpTip)}
                  </WarningComponent>
               ) : null}

               <div className="row">
                  <div
                     style={{
                        color: UserColorsMapping[user.color],
                        fontFamily: getUserFont(user.attr),
                     }}
                     className={cls(hasFlag(user.attr, UserAttributes.DLC3) ? "player-handle-glow" : null)}
                  >
                     {user.handle}
                  </div>
                  <LazyTippy content={getCountryName(user?.flag)}>
                     <PlayerFlagComponent name={user.flag} style={{ marginLeft: "0.5rem" }} scale={0.75} />
                  </LazyTippy>
                  {hasFlag(user.attr, UserAttributes.DLC1) ? (
                     <LazyTippy content={$t(L.AccountSupporter)}>
                        <MiscTextureComponent name="Supporter" scale={0.18} />
                     </LazyTippy>
                  ) : null}
                  {hasFlag(user.attr, UserAttributes.DLC3) ? (
                     <LazyTippy content={$t(L.KeeperOfOurServer)}>
                        <MiscTextureComponent name="Supporter2" scale={0.18} />
                     </LazyTippy>
                  ) : null}
                  <div className="f1" />
                  <div
                     className={classNames("text-link text-strong", { disabled: !user })}
                     onClick={() => {
                        if (user) {
                           showModal(<ChangePlayerHandleModal />);
                        } else {
                           playError();
                        }
                     }}
                  >
                     {$t(L.ChangePlayerHandle)}
                  </div>
               </div>
               <div className="row text-strong mt5">
                  <div className="f1">{$t(L.AccountLevel)}</div>
                  <AccountLevelComponent
                     level={accountLevel}
                     scale={0.15}
                     style={{ marginRight: "0.5rem" }}
                  />
                  <div>{AccountLevelNames[accountLevel]()}</div>
               </div>
            </>
         )}
         <AccountDetails />
         <MobileSupporterPackComponent />
      </fieldset>
   );
}

function AccountDetails(): React.ReactNode {
   const [playTime, setPlayTime] = useState(0);
   const [showDetails, setShowDetails] = useState(false);
   const user = useUser();
   useEffect(() => {
      (async () => {
         if (user?.level === AccountLevel.Tribune) {
            setPlayTime(await client.getPlayTime());
         }
      })();
   }, [user]);
   const cond1 = playTime * 1000 > AccountLevelPlayTime[AccountLevel.Quaestor];
   const cond2 = hasFlag(user?.attr ?? 0, UserAttributes.DLC1);
   const noPendingGreatPerson = () =>
      getRebirthGreatPeopleCount() +
         sizeOf(getGameState().greatPeople) +
         getGameState().greatPeopleChoicesV2.length +
         getGameOptions().greatPeopleChoicesV2.length <=
      0;

   if (!showDetails) {
      if (user?.level === AccountLevel.Tribune && (cond1 || cond2)) {
         return (
            <div className="text-link text-strong mt5" onClick={() => setShowDetails(true)}>
               <AccountLevelComponent
                  level={AccountLevel.Quaestor}
                  scale={0.17}
                  style={{ display: "inline-block", verticalAlign: "middle", marginRight: "0.5rem" }}
               />
               {$t(L.AccountTypeShowDetailsTribune)}
            </div>
         );
      }
      return (
         <div className="text-link mt5" onClick={() => setShowDetails(true)}>
            {$t(L.AccountTypeShowDetails)}
         </div>
      );
   }

   return (
      <>
         <div className="separator" />
         <div className="table-view text-small">
            <table>
               <tbody>
                  <tr>
                     <th></th>
                     <th>
                        <TextWithHelp content={AccountLevelNames[AccountLevel.Tribune]()} noStyle>
                           <AccountLevelComponent level={AccountLevel.Tribune} scale={0.2} />
                        </TextWithHelp>
                     </th>
                     <th>
                        <TextWithHelp content={AccountLevelNames[AccountLevel.Quaestor]()} noStyle>
                           <AccountLevelComponent level={AccountLevel.Quaestor} scale={0.2} />
                        </TextWithHelp>
                     </th>
                     <th>
                        <TextWithHelp content={AccountLevelNames[AccountLevel.Aedile]()} noStyle>
                           <AccountLevelComponent level={AccountLevel.Aedile} scale={0.2} />
                        </TextWithHelp>
                     </th>
                     <th>
                        <TextWithHelp content={AccountLevelNames[AccountLevel.Praetor]()} noStyle>
                           <AccountLevelComponent level={AccountLevel.Praetor} scale={0.2} />
                        </TextWithHelp>
                     </th>
                     <th>
                        <TextWithHelp content={AccountLevelNames[AccountLevel.Consul]()} noStyle>
                           <AccountLevelComponent level={AccountLevel.Consul} scale={0.2} />
                        </TextWithHelp>
                     </th>
                     <th>
                        <TextWithHelp content={AccountLevelNames[AccountLevel.Caesar]()} noStyle>
                           <AccountLevelComponent level={AccountLevel.Caesar} scale={0.2} />
                        </TextWithHelp>
                     </th>
                     <th>
                        <TextWithHelp content={AccountLevelNames[AccountLevel.Augustus]()} noStyle>
                           <AccountLevelComponent level={AccountLevel.Augustus} scale={0.2} />
                        </TextWithHelp>
                     </th>
                  </tr>
                  <tr>
                     <td>{$t(L.AccountChatBadge)}</td>
                     <td>
                        <div className="m-icon small text-red">cancel</div>
                     </td>
                     <td>
                        <div className="m-icon small text-green">check_circle</div>
                     </td>
                     <td>
                        <div className="m-icon small text-green">check_circle</div>
                     </td>
                     <td>
                        <div className="m-icon small text-green">check_circle</div>
                     </td>
                     <td>
                        <div className="m-icon small text-green">check_circle</div>
                     </td>
                     <td>
                        <div className="m-icon small text-green">check_circle</div>
                     </td>
                     <td>
                        <div className="m-icon small text-green">check_circle</div>
                     </td>
                  </tr>
                  <tr>
                     <td>
                        <TextWithHelp
                           content={
                              <>
                                 <div className="row g5">
                                    <MiscTextureComponent name="Supporter" scale={0.15} />
                                    <div>{$t(L.Plus2ActiveTradesForSupporter)}</div>
                                 </div>
                                 <div className="row g5">
                                    <MiscTextureComponent name="Supporter2" scale={0.15} />
                                    <div>{$t(L.Plus2ActiveTradesForKeeperOfOurServer)}</div>
                                 </div>
                              </>
                           }
                        >
                           {$t(L.AccountActiveTrade)}
                        </TextWithHelp>
                     </td>
                     <td>{AccountLevelMaxActiveTrades[AccountLevel.Tribune]}</td>
                     <td>{AccountLevelMaxActiveTrades[AccountLevel.Quaestor]}</td>
                     <td>{AccountLevelMaxActiveTrades[AccountLevel.Aedile]}</td>
                     <td>{AccountLevelMaxActiveTrades[AccountLevel.Praetor]}</td>
                     <td>{AccountLevelMaxActiveTrades[AccountLevel.Consul]}</td>
                     <td>{AccountLevelMaxActiveTrades[AccountLevel.Caesar]}</td>
                     <td>{AccountLevelMaxActiveTrades[AccountLevel.Augustus]}</td>
                  </tr>
                  <tr>
                     <td>{$t(L.AccountTradeValuePerMinute)}</td>
                     <td>
                        <FormatNumber value={TRIBUNE_TRADE_VALUE_PER_MINUTE} />
                     </td>
                     <td>∞</td>
                     <td>∞</td>
                     <td>∞</td>
                     <td>∞</td>
                     <td>∞</td>
                     <td>∞</td>
                  </tr>
                  <tr>
                     <td>{$t(L.AccountTradePriceRange)}</td>
                     <td>{formatPercent(AccountLevelTradePriceRange[AccountLevel.Tribune])}</td>
                     <td>{formatPercent(AccountLevelTradePriceRange[AccountLevel.Quaestor])}</td>
                     <td>{formatPercent(AccountLevelTradePriceRange[AccountLevel.Aedile])}</td>
                     <td>{formatPercent(AccountLevelTradePriceRange[AccountLevel.Praetor])}</td>
                     <td>{formatPercent(AccountLevelTradePriceRange[AccountLevel.Consul])}</td>
                     <td>{formatPercent(AccountLevelTradePriceRange[AccountLevel.Caesar])}</td>
                     <td>{formatPercent(AccountLevelTradePriceRange[AccountLevel.Augustus])}</td>
                  </tr>
                  <tr>
                     <td>{$t(L.MaxTariff)}</td>
                     <td>{formatPercent(AccountLevelMaxTariffRate[AccountLevel.Tribune])}</td>
                     <td>{formatPercent(AccountLevelMaxTariffRate[AccountLevel.Quaestor])}</td>
                     <td>{formatPercent(AccountLevelMaxTariffRate[AccountLevel.Aedile])}</td>
                     <td>{formatPercent(AccountLevelMaxTariffRate[AccountLevel.Praetor])}</td>
                     <td>{formatPercent(AccountLevelMaxTariffRate[AccountLevel.Consul])}</td>
                     <td>{formatPercent(AccountLevelMaxTariffRate[AccountLevel.Caesar])}</td>
                     <td>{formatPercent(AccountLevelMaxTariffRate[AccountLevel.Augustus])}</td>
                  </tr>
                  <tr>
                     <td>
                        <TextWithHelp content={$t(L.AccountTradeTileReservationTimeDesc)}>
                           {$t(L.AccountTradeTileReservationTime)}
                        </TextWithHelp>
                     </td>
                     <td>{TradeTileReservationDays[AccountLevel.Tribune]}d</td>
                     <td>{TradeTileReservationDays[AccountLevel.Quaestor]}d</td>
                     <td>{TradeTileReservationDays[AccountLevel.Aedile]}d</td>
                     <td>{TradeTileReservationDays[AccountLevel.Praetor]}d</td>
                     <td>{TradeTileReservationDays[AccountLevel.Consul]}d</td>
                     <td>{TradeTileReservationDays[AccountLevel.Caesar]}d</td>
                     <td>{TradeTileReservationDays[AccountLevel.Augustus]}d</td>
                  </tr>
                  <tr>
                     <td>{$t(L.TradeTile)}</td>
                     <td>{AccountLevelTileCount[AccountLevel.Tribune]}</td>
                     <td>{AccountLevelTileCount[AccountLevel.Quaestor]}</td>
                     <td>{AccountLevelTileCount[AccountLevel.Aedile]}</td>
                     <td>{AccountLevelTileCount[AccountLevel.Praetor]}</td>
                     <td>{AccountLevelTileCount[AccountLevel.Consul]}</td>
                     <td>{AccountLevelTileCount[AccountLevel.Caesar]}</td>
                     <td>{AccountLevelTileCount[AccountLevel.Augustus]}</td>
                  </tr>
                  <tr>
                     <td>{$t(L.AccountPlayTimeRequirementV2)}</td>
                     <td>-</td>
                     <td>{AccountLevelPlayTime[AccountLevel.Quaestor] / HOUR}</td>
                     <td>{AccountLevelPlayTime[AccountLevel.Aedile] / HOUR}</td>
                     <td>{AccountLevelPlayTime[AccountLevel.Praetor] / HOUR}</td>
                     <td>{AccountLevelPlayTime[AccountLevel.Consul] / HOUR}</td>
                     <td>{AccountLevelPlayTime[AccountLevel.Caesar] / HOUR}</td>
                     <td>{AccountLevelPlayTime[AccountLevel.Augustus] / HOUR}</td>
                  </tr>
                  <tr>
                     <td>{$t(L.AccountGreatPeopleLevelRequirement)}</td>
                     <td>-</td>
                     <td>{AccountLevelGreatPeopleLevel[AccountLevel.Quaestor]}</td>
                     <td>{AccountLevelGreatPeopleLevel[AccountLevel.Aedile]}</td>
                     <td>{AccountLevelGreatPeopleLevel[AccountLevel.Praetor]}</td>
                     <td>{AccountLevelGreatPeopleLevel[AccountLevel.Consul]}</td>
                     <td>{AccountLevelGreatPeopleLevel[AccountLevel.Caesar]}</td>
                     <td>{AccountLevelGreatPeopleLevel[AccountLevel.Augustus]}</td>
                  </tr>
               </tbody>
            </table>
         </div>
         <div className="sep5"></div>
         {user?.level === AccountLevel.Tribune ? (
            <>
               <div className="separator" />
               <WarningComponent className="mb10" icon="info">
                  <RenderHTML className="text-small" html={$t(L.TribuneUpgradeDescV5)} />
               </WarningComponent>
               <RenderHTML html={$t(L.AccountLevelUpgradeConditionAnyHTML)} />
               <div className="separator" />
               <div className="row text-small">
                  <div className="f1">
                     {$t(L.AccountLevelPlayTime, {
                        requiredTime: formatHM(AccountLevelPlayTime[AccountLevel.Quaestor]),
                        actualTime: formatHM(playTime * 1000),
                     })}
                  </div>
                  {cond1 ? (
                     <div className="m-icon small ml10 text-green">check_circle</div>
                  ) : (
                     <div className="m-icon small ml10 text-red">cancel</div>
                  )}
               </div>
               <div className="separator" />
               <div className="row text-small">
                  <div className="f1">{$t(L.AccountLevelSupporterPack)}</div>
                  {cond2 ? (
                     <div className="m-icon small ml10 text-green">check_circle</div>
                  ) : (
                     <div className="m-icon small ml10 text-red">cancel</div>
                  )}
               </div>
               <div className="separator" />
               <button
                  className="w100 text-strong row"
                  disabled={!cond1 && !cond2}
                  onClick={() => {
                     playClick();
                     if (!noPendingGreatPerson()) {
                        playError();
                        showModal(
                           <AlertModal title={$t(L.TribuneUpgradeDescGreatPeopleWarningTitle)}>
                              <div className="row">
                                 <div className="m-icon text-orange mr10" style={{ fontSize: "4.8rem" }}>
                                    warning
                                 </div>
                                 <RenderHTML
                                    className="f1"
                                    html={$t(L.TribuneUpgradeDescGreatPeopleWarning)}
                                 />
                              </div>
                           </AlertModal>,
                        );
                        return;
                     }
                     showModal(
                        <ConfirmModal
                           title={$t(L.AccountUpgradeConfirm)}
                           onConfirm={async () => {
                              try {
                                 await client.upgrade();
                                 playLevelUp();
                                 await resetToCity(uuid4(), getGameState().city, 0);
                                 const options = getGameOptions();
                                 options.greatPeopleChoicesV2 = [];
                                 upgradeAllUpgradeablePermanentGreatPeople(options);
                                 forEach(options.greatPeople, (k, v) => {
                                    const maxLevel = getTribuneUpgradeMaxLevel(Config.GreatPerson[k].age);
                                    if (v.level >= maxLevel) {
                                       v.level = maxLevel;
                                       v.amount = 0;
                                    }
                                 });
                                 options.ageWisdom = {};
                                 options.timelessWisdom = 0;
                                 options.rankUpFlags = RankUpFlags.Upgraded;
                                 await saveGame();
                                 window.location.reload();
                              } catch (error) {
                                 playError();
                                 showToast(error);
                              }
                           }}
                        >
                           <RenderHTML html={$t(L.AccountUpgradeConfirmDescV2)} />
                        </ConfirmModal>,
                     );
                  }}
               >
                  <div className="m-icon small">vpn_lock</div>
                  <div className="f1 text-center">{$t(L.AccountUpgradeButton)}</div>
               </button>
            </>
         ) : null}
      </>
   );
}
