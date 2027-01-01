import classNames from "classnames";
import type { PropsWithChildren } from "react";
import { useEffect, useRef, useState } from "react";
import { isChristmas, isHalloween } from "../../../shared/definitions/TimedBuildingUnlock";
import { DISCORD_URL, SUPPORTER_PACK_URL } from "../../../shared/logic/Constants";
import { Tick } from "../../../shared/logic/TickLogic";
import { isSaveOwner } from "../../../shared/utilities/DatabaseShared";
import { isNullOrUndefined, sizeOf } from "../../../shared/utilities/Helper";
import { $t, L } from "../../../shared/utilities/i18n";
import Bat from "../../images/Bat.svg";
import SpiderWeb from "../../images/SpiderWeb.svg";
import Xmas1 from "../../images/Xmas1.png";
import Xmas2 from "../../images/Xmas2.png";
import Xmas3 from "../../images/Xmas3.png";
import Xmas4 from "../../images/Xmas4.png";
import Xmas5 from "../../images/Xmas5.png";
import Xmas6 from "../../images/Xmas6.png";
import Xmas7 from "../../images/Xmas7.png";
import Xmas8 from "../../images/Xmas8.png";
import { compressSave, saveGame, useFloatingMode } from "../Global";
import { client, usePlatformInfo, useUser } from "../rpc/RPCClient";
import { SteamClient, isSteam } from "../rpc/SteamClient";
import { getOwnedTradeTile } from "../scenes/PathFinder";
import { PlayerMapScene } from "../scenes/PlayerMapScene";
import { TechTreeScene } from "../scenes/TechTreeScene";
import { WorldScene } from "../scenes/WorldScene";
import { openUrl } from "../utilities/Platform";
import { Singleton } from "../utilities/Singleton";
import { playClick, playError } from "../visuals/Sound";
import { AboutModal } from "./AboutModal";
import { BlueprintPage } from "./BlueprintPage";
import { GameplayOptionPage } from "./GameplayOptionPage";
import { showModal, showToast } from "./GlobalModal";
import { ManageAgeWisdomModal } from "./ManageAgeWisdomModal";
import { ManagePermanentGreatPersonModal } from "./ManagePermanentGreatPersonModal";
import { ManualAndGuidePage } from "./ManualAndGuidePage";
import { PatchNotesPage } from "./PatchNotesPage";
import { PlayerTradeModal } from "./PlayerTradeModal";
import { RebirthModal } from "./RebirthModal";
import { ShortcutPage } from "./ShortcutPage";
import { ThemePage } from "./ThemePage";

type MenuItemOptions = "view" | "options" | "help" | null;

function MenuButton({ name }: { name: string }): React.ReactNode {
   return (
      <>
         <span className="menu-hotkey">{name.substring(0, 1)}</span>
         {name.substring(1)}
      </>
   );
}

function MenuItem({ check, children }: PropsWithChildren<{ check: boolean }>): React.ReactNode {
   return (
      <>
         <svg
            width="1.6rem"
            height="1.6rem"
            viewBox="0 0 16 16"
            xmlns="http://www.w3.org/2000/svg"
            style={{
               fill: "currentcolor",
               display: "inline-block",
               verticalAlign: "middle",
               visibility: check ? "visible" : "hidden",
               marginRight: "0.2rem",
               marginLeft: "0.2rem",
            }}
         >
            <path d="M5 7v3l2 2 5-5V4L7 9Z"></path>
         </svg>
         {children}
      </>
   );
}

const XmasImages = [Xmas1, Xmas2, Xmas3, Xmas4, Xmas5, Xmas6, Xmas7, Xmas8];
const XmasImage = XmasImages[Math.floor(Math.random() * XmasImages.length)];

export function MenuComponent(): React.ReactNode {
   const [active, setActive] = useState<MenuItemOptions>(null);
   const buttonRef = useRef(null);
   const user = useUser();
   const platformInfo = usePlatformInfo();
   const isFloating = useFloatingMode();
   useEffect(() => {
      function onPointerDown(e: PointerEvent) {
         setActive(null);
      }
      window.addEventListener("pointerdown", onPointerDown);
      return () => {
         window.removeEventListener("pointerdown", onPointerDown);
      };
   }, []);
   const now = new Date();
   return (
      <>
         <div className="menus">
            <div
               ref={buttonRef}
               className={classNames({
                  "menu-button": true,
                  active: active === "view",
               })}
               onPointerDown={(e) => {
                  e.nativeEvent.stopPropagation();
                  active === "view" ? setActive(null) : setActive("view");
               }}
               onPointerOver={(e) => {
                  if (active !== null && active !== "view") {
                     setActive("view");
                  }
               }}
            >
               <MenuButton name={$t(L.ViewMenu)} />
               <div
                  className={classNames({
                     "menu-popover": true,
                     active: active === "view",
                  })}
               >
                  <div
                     className="menu-popover-item"
                     onPointerDown={(e) => {
                        Singleton().sceneManager.loadScene(WorldScene);
                        setActive(null);
                     }}
                  >
                     <MenuItem check={Singleton().sceneManager.isCurrent(WorldScene)}>
                        {$t(L.CityViewMap)}
                     </MenuItem>
                  </div>
                  <div
                     className="menu-popover-item"
                     onPointerDown={(e) => {
                        Singleton().sceneManager.loadScene(TechTreeScene);
                        setActive(null);
                     }}
                  >
                     <MenuItem check={Singleton().sceneManager.isCurrent(TechTreeScene)}>
                        {$t(L.ResearchMenu)}
                     </MenuItem>
                  </div>
                  {sizeOf(Tick.current.playerTradeBuildings) <= 0 ? null : (
                     <div
                        className="menu-popover-item"
                        onPointerDown={(e) => {
                           Singleton().sceneManager.loadScene(PlayerMapScene);
                           setActive(null);
                        }}
                     >
                        <MenuItem check={Singleton().sceneManager.isCurrent(PlayerMapScene)}>
                           {$t(L.PlayerMapMenuV2)}
                        </MenuItem>
                     </div>
                  )}
                  {getOwnedTradeTile() && Tick.current.playerTradeBuildings.size > 0 ? (
                     <div
                        className="menu-popover-item"
                        onPointerDown={(e) => {
                           showModal(<PlayerTradeModal />);
                           setActive(null);
                        }}
                     >
                        <MenuItem check={Singleton().sceneManager.isCurrent(PlayerMapScene)}>
                           {$t(L.PlayerTradeMenu)}
                        </MenuItem>
                     </div>
                  ) : null}
                  <div
                     className="menu-popover-item"
                     onPointerDown={(e) => {
                        showModal(<RebirthModal />);
                        setActive(null);
                     }}
                  >
                     <MenuItem check={false}>{$t(L.Reborn)}</MenuItem>
                  </div>
                  <div
                     className="menu-popover-item"
                     onPointerDown={(e) => {
                        showModal(<ManagePermanentGreatPersonModal adaptiveOnly={false} />);
                        setActive(null);
                     }}
                  >
                     <MenuItem check={false}>{$t(L.GreatPeople)}</MenuItem>
                  </div>
                  <div
                     className="menu-popover-item"
                     onPointerDown={(e) => {
                        showModal(<ManageAgeWisdomModal />);
                        setActive(null);
                     }}
                  >
                     <MenuItem check={false}>{$t(L.AgeWisdom)}</MenuItem>
                  </div>
               </div>
            </div>
            <div
               ref={buttonRef}
               className={classNames({
                  "menu-button": true,
                  active: active === "options",
               })}
               onPointerDown={(e) => {
                  e.nativeEvent.stopPropagation();
                  active === "options" ? setActive(null) : setActive("options");
               }}
               onPointerOver={(e) => {
                  if (active !== null && active !== "options") {
                     setActive("options");
                  }
               }}
            >
               <MenuButton name={$t(L.OptionsMenu)} />
               <div
                  className={classNames({
                     "menu-popover": true,
                     active: active === "options",
                  })}
               >
                  <div
                     className="menu-popover-item"
                     onPointerDown={() => {
                        Singleton().routeTo(GameplayOptionPage, {});
                     }}
                  >
                     <MenuItem check={false}>{$t(L.Gameplay)}</MenuItem>
                  </div>
                  <div
                     className="menu-popover-item"
                     onPointerDown={() => {
                        Singleton().routeTo(ThemePage, {});
                     }}
                  >
                     <MenuItem check={false}>{$t(L.Theme)}</MenuItem>
                  </div>
                  <div
                     className="menu-popover-item"
                     onPointerDown={() => {
                        Singleton().routeTo(ShortcutPage, {});
                     }}
                  >
                     <MenuItem check={false}>{$t(L.Shortcut)}</MenuItem>
                  </div>
                  <div
                     className="menu-popover-item"
                     onPointerDown={async () => {
                        try {
                           await saveGame();
                           window.location.search = "?scene=Save";
                        } catch (err) {
                           playError();
                           showToast(err);
                        }
                     }}
                  >
                     <MenuItem check={false}>{$t(L.ManageSave)}</MenuItem>
                  </div>
                  <div
                     className="menu-popover-item"
                     onPointerDown={() => {
                        Singleton().sceneManager.loadScene(WorldScene);
                        Singleton().routeTo(BlueprintPage, {});
                     }}
                  >
                     <MenuItem check={false}>{$t(L.Blueprints)}</MenuItem>
                  </div>
               </div>
            </div>
            <div
               ref={buttonRef}
               className={classNames({
                  "menu-button": true,
                  active: active === "help",
               })}
               onPointerDown={(e) => {
                  e.nativeEvent.stopPropagation();
                  active === "help" ? setActive(null) : setActive("help");
               }}
               onPointerOver={(e) => {
                  if (active !== null && active !== "help") {
                     setActive("help");
                  }
               }}
            >
               <MenuButton name={$t(L.HelpMenu)}></MenuButton>
               <div
                  className={classNames({
                     "menu-popover": true,
                     active: active === "help",
                  })}
               >
                  <div
                     className="menu-popover-item"
                     onPointerDown={() => {
                        Singleton().routeTo(PatchNotesPage, {});
                     }}
                  >
                     <MenuItem check={false}>{$t(L.PatchNotes)}</MenuItem>
                  </div>
                  <div
                     className="menu-popover-item"
                     onPointerDown={() => {
                        Singleton().routeTo(ManualAndGuidePage, {});
                     }}
                  >
                     <MenuItem check={false}>{$t(L.ManualAndGuide)}</MenuItem>
                  </div>
                  <div
                     className="menu-popover-item"
                     onPointerDown={() => {
                        openUrl(DISCORD_URL);
                     }}
                  >
                     <MenuItem check={false}>{$t(L.JoinDiscord)}</MenuItem>
                  </div>
                  <div
                     className="menu-popover-item"
                     onPointerDown={() => {
                        const userId = user?.userId ?? "Unknown Id";
                        const tag = `(${user?.handle ?? "Unknown Handle"}/${userId})`;
                        const subject = `CivIdle In-Game Message ${tag}`;
                        const body = [
                           "Please provide as much details as possible (step-by-step reproductions, screenshots, screen recording, etc)\n",
                           "----- Keep the following tag for identification -----",
                           tag,
                        ];
                        openUrl(
                           `mailto:hi@fishpondstudio.com?subject=${encodeURIComponent(
                              subject,
                           )}&body=${encodeURIComponent(body.join("\n"))}`,
                        );
                     }}
                  >
                     <MenuItem check={false}>{$t(L.EmailDeveloper)}</MenuItem>
                  </div>
                  <div
                     className="menu-popover-item"
                     onPointerDown={() => {
                        playClick();
                        openUrl(SUPPORTER_PACK_URL);
                     }}
                  >
                     <MenuItem check={false}>{$t(L.SupporterPack)}</MenuItem>
                  </div>
                  {isSteam() && (
                     <div
                        className="menu-popover-item"
                        onPointerDown={() => {
                           saveGame()
                              .then(() => SteamClient.quit())
                              .catch((e) => {
                                 playError();
                                 showToast(e);
                              });
                        }}
                     >
                        <MenuItem check={false}>{$t(L.SaveAndExit)}</MenuItem>
                     </div>
                  )}
                  {isSteam() &&
                  user &&
                  !isNullOrUndefined(platformInfo?.connectedUserId) &&
                  isSaveOwner(platformInfo, user) ? (
                     <div
                        className="menu-popover-item"
                        onPointerDown={async () => {
                           try {
                              await saveGame();
                              await client.checkInSave(await compressSave());
                              SteamClient.quit();
                           } catch (error) {
                              playError();
                              showToast(error);
                           }
                        }}
                     >
                        <MenuItem check={false}>{$t(L.CheckInAndExit)}</MenuItem>
                     </div>
                  ) : null}
                  <div
                     className="menu-popover-item"
                     onPointerDown={() => {
                        showModal(<AboutModal />);
                     }}
                  >
                     <MenuItem check={false}>{$t(L.About)}</MenuItem>
                  </div>
               </div>
            </div>
            {isHalloween(now) ? (
               <img
                  src={SpiderWeb}
                  style={{
                     position: "absolute",
                     top: "-2.5rem",
                     right: "5rem",
                     zIndex: 1,
                     pointerEvents: "none",
                     width: "8rem",
                  }}
               />
            ) : null}
            {isHalloween(now) ? (
               <img
                  src={Bat}
                  style={{
                     position: "absolute",
                     top: "-2rem",
                     right: "20rem",
                     width: "6.2rem",
                     height: "3.8rem",
                     zIndex: 1,
                     pointerEvents: "none",
                  }}
               />
            ) : null}
            {isChristmas(now) ? (
               <img
                  src={XmasImage}
                  style={{
                     position: "absolute",
                     top: "-2rem",
                     right: "8rem",
                     zIndex: 1,
                     pointerEvents: "none",
                     height: "5rem",
                  }}
               />
            ) : null}
         </div>
         <div className="separator"></div>
      </>
   );
}
