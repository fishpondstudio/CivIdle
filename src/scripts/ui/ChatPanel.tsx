import { LazyTippy } from "./LazyTippy";
import classNames from "classnames";
import type React from "react";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import {
   getGameOptions,
   notifyGameOptionsUpdate,
   notifyGameStateUpdate,
} from "../../../shared/logic/GameStateLogic";
import {
   AccountLevel,
   ChatAttributes,
   ChatChannels,
   ChatMaxChars,
   UserColorsMapping,
   type ChatChannel,
   type IChat,
   type IUser,
} from "../../../shared/utilities/Database";
import { cls, escapeHtml, firstKeyOf, hasFlag, pointToTile } from "../../../shared/utilities/Helper";
import { censor } from "../../../shared/utilities/ProfanityFilter";
import { TypedEvent } from "../../../shared/utilities/TypedEvent";
import { $t, L } from "../../../shared/utilities/i18n";
import chatActive from "../../images/chat_active.png";
import chatInactive from "../../images/chat_inactive.png";
import { ToggleChatWindow, useFloatingMode, useGameOptions, useGameState } from "../Global";
import { AccountLevelNames } from "../logic/AccountLevel";
import { handleChatCommand } from "../logic/ChatCommand";
import {
   addSystemMessage,
   BlockedPlayers,
   client,
   useChatMessages,
   useUser,
   type IClientChat,
   type LocalChat,
} from "../rpc/RPCClient";
import { isSteam, SteamClient } from "../rpc/SteamClient";
import { getCountryName } from "../utilities/CountryCode";
import { useTypedEvent } from "../utilities/Hook";
import { openUrl } from "../utilities/Platform";
import { playError } from "../visuals/Sound";
import { BottomPanel } from "./BottomPanel";
import { ConfirmModal } from "./ConfirmModal";
import { showModal, showTextToast } from "./GlobalModal";
import { filterPlayerName } from "./PlayerTradeComponent";
import { PlayerTradeModal } from "./PlayerTradeModal";
import { html } from "./RenderHTMLComponent";
import { SelectChatChannelModal } from "./SelectChatChannelModal";
import { ResourcesTab } from "./StatisticsBuildingBody";
import { AccountLevelComponent, MiscTextureComponent, PlayerFlagComponent } from "./TextureSprites";
import { getChatFont } from "./UserFont";

const SetChatInput = new TypedEvent<{ channel: ChatChannel; getContent: (old: string) => string }>();

export function ChatPanel(): React.ReactNode {
   const options = useGameOptions();
   if (options.chatChannels.size === 0) {
      options.chatChannels.add(firstKeyOf(ChatChannels)!);
   }
   const isFloating = useFloatingMode();
   const messages = useChatMessages().filter(
      (m) => !BlockedPlayers.has(m.name) && (!("channel" in m) || options.chatChannels.has(m.channel)),
   );
   const [showChatWindow, setShowChatWindow] = useState(false);
   const user = useUser();
   const gs = useGameState();

   useTypedEvent(ToggleChatWindow, (on) => {
      setShowChatWindow(on);
   });

   const closeChatWindow = useCallback((channel: ChatChannel) => {
      const options = getGameOptions();
      if (options.chatChannels.size <= 1) {
         setShowChatWindow(false);
      } else {
         options.chatChannels.delete(channel);
         notifyGameOptionsUpdate(options);
      }
   }, []);

   const onMinimizeChatWindow = useCallback(() => {
      setShowChatWindow(false);
   }, []);

   const style: React.CSSProperties = {
      contentVisibility: showChatWindow ? "visible" : "hidden",
   };

   if (!CSS.supports("content-visibility", "visible") || !CSS.supports("content-visibility", "hidden")) {
      style.display = showChatWindow ? "flex" : "none";
   }

   if (isFloating) {
      return null;
   }

   return (
      <div id="chat-panel" className="window">
         <div
            className="row pointer"
            style={{ width: "100%", height: "100%" }}
            onClick={() => setShowChatWindow(!showChatWindow)}
         >
            <img
               style={{
                  width: "1.6rem",
                  height: "1.6rem",
                  margin: "0 0.5rem",
               }}
               src={user != null ? chatActive : chatInactive}
            />
            {options.chatHideLatestMessage ? null : (
               <div className="chat-message pointer">
                  <LatestMessage messages={messages} />
               </div>
            )}
         </div>
         <BottomPanel />
         <div style={style}>
            {Array.from(options.chatChannels).map((channel, i) => (
               <ChatWindow
                  messages={messages.filter((m) => m.channel === channel)}
                  left={350 * i}
                  key={channel}
                  channel={channel}
                  show={showChatWindow}
                  onClose={closeChatWindow}
                  onMinimize={onMinimizeChatWindow}
               />
            ))}
         </div>
         {gs.pinStatPanel ? (
            <div
               className="window stat-content"
               style={{ left: showChatWindow ? `${35 * options.chatChannels.size}rem` : 0 }}
            >
               <div className="title-bar">
                  <div className="title-bar-text">{$t(L.StatisticsOffice)}</div>
                  <div className="title-bar-controls">
                     <button
                        aria-label="Close"
                        onClick={() => {
                           gs.pinStatPanel = false;
                           notifyGameStateUpdate(gs);
                        }}
                     ></button>
                  </div>
               </div>
               <ResourcesTab gameState={gs} xy={pointToTile({ x: 0, y: 0 })} />
            </div>
         ) : null}
      </div>
   );
}

const ChatWindow = memo(_ChatWindow, (prev, next) => {
   return (
      prev.channel === next.channel &&
      prev.show === next.show &&
      prev.onClose === next.onClose &&
      prev.onMinimize === next.onMinimize &&
      prev.left === next.left &&
      prev.messages.length === next.messages.length &&
      prev.messages.every((m, i) => m.id === next.messages[i].id)
   );
});

function _ChatWindow({
   show,
   messages,
   channel,
   left,
   onClose,
   onMinimize,
}: {
   messages: LocalChat[];
   show: boolean;
   channel: ChatChannel;
   left: number;
   onClose: (channel: ChatChannel) => void;
   onMinimize: () => void;
}): React.ReactNode {
   const scrollAreaRef = useRef<HTMLDivElement>(null);
   const shouldScroll = useRef(false);
   const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;
   const user = useUser();

   // biome-ignore lint/correctness/useExhaustiveDependencies:
   useEffect(() => {
      if (!shouldScroll.current) return;
      scrollAreaRef.current?.scrollTo({
         top: scrollAreaRef.current.scrollHeight,
         behavior: "smooth",
      });
   }, [lastMessage?.id ?? 0, user]);

   const onImageLoaded = useCallback(() => {
      if (!shouldScroll.current) return;
      scrollAreaRef.current?.scrollTo({
         top: scrollAreaRef.current.scrollHeight,
         behavior: "smooth",
      });
   }, []);

   // biome-ignore lint/correctness/useExhaustiveDependencies:
   useEffect(() => {
      scrollAreaRef.current?.scrollTo({
         top: scrollAreaRef.current.scrollHeight,
         behavior: "instant",
      });
   }, [show]);

   return (
      <div className="chat-content window" style={{ left: `${left / 10}rem` }}>
         <div className="title-bar">
            <div className="title-bar-text">{ChatChannels[channel]}</div>
            <div className="title-bar-controls">
               <button aria-label="Minimize" onClick={onMinimize}></button>
               <button aria-label="Close" onClick={() => onClose(channel)}></button>
            </div>
         </div>
         <div
            ref={scrollAreaRef}
            onMouseEnter={() => {
               shouldScroll.current = false;
            }}
            onMouseLeave={() => {
               shouldScroll.current = true;
            }}
            className="window-content inset-shallow"
         >
            {messages.map((c) => {
               return <ChatMessage key={c.id} user={user} chat={c} onImageLoaded={onImageLoaded} />;
            })}
            {user !== null ? null : (
               <div className="text-desc text-center text-small mv10">{$t(L.ChatReconnect)}</div>
            )}
         </div>
         <ChatInput
            channel={channel}
            onChatSend={() => {
               shouldScroll.current = true;
            }}
         />
      </div>
   );
}

let helloWorldAchievementUnlocked = false;

function ChatInput({
   onChatSend,
   channel,
}: { onChatSend: (message: string) => void; channel: ChatChannel }): React.ReactNode {
   const user = useUser();
   const [chat, setChat] = useState("");
   const chatInput = useRef<HTMLInputElement>(null);
   const sendChat = () => {
      if (!chat) return;
      if (chat.startsWith("/")) {
         const command = chat.substring(1);
         addSystemMessage(`$ ${command}`);
         handleChatCommand(command, channel).catch((e) => addSystemMessage(`${command}: ${e}`));
      } else {
         client
            .chat(censor(chat), channel)
            .then(() => {
               if (!isSteam()) {
                  return;
               }
               if (!helloWorldAchievementUnlocked) {
                  helloWorldAchievementUnlocked = true;
                  SteamClient.unlockAchievement("HelloWorld");
               }
            })
            .catch((e) => {
               playError();
               showTextToast(String(e));
            });
      }
      onChatSend(chat);
      setChat("");
   };
   useTypedEvent(SetChatInput, (e) => {
      if (e.channel === channel) {
         setChat(e.getContent);
         chatInput.current?.focus();
      }
   });
   const [showChatChannel, setShowChatChannel] = useState(false);
   return (
      <div className="row" style={{ padding: "0.2rem", position: "relative" }}>
         <SelectChatChannelModal
            show={showChatChannel}
            style={{ position: "absolute", bottom: "100%", left: 0 }}
            onClose={() => setShowChatChannel(false)}
         />
         <LazyTippy content={ChatChannels[channel]}>
            <div
               className="language-switch pointer"
               onClick={() => {
                  setShowChatChannel(!showChatChannel);
               }}
            >
               {channel.toUpperCase()}
            </div>
         </LazyTippy>
         <input
            ref={chatInput}
            className={classNames({ "f1 w100": true, "is-chat-command": chat.startsWith("/") })}
            type="text"
            style={{ margin: "0 0.2rem 0 0" }}
            value={chat}
            onInput={(e) => {
               setChat(e.currentTarget.value);
            }}
            maxLength={ChatMaxChars[user?.level ?? AccountLevel.Tribune]}
            onKeyDown={(e) => {
               if (e.key === "Enter") {
                  sendChat();
               }
            }}
         />
         <button onClick={sendChat}>{$t(L.ChatSend)}</button>
      </div>
   );
}

function _ChatMessage({
   user,
   chat,
   onImageLoaded,
}: {
   user: IUser | null;
   chat: IClientChat;
   onImageLoaded: () => void;
}): React.ReactNode {
   return (
      <div
         className={classNames({
            "chat-message-item": true,
            "is-even": chat.id % 2 === 0,
            "mentions-me": user
               ? chat.message.toLowerCase().includes(`@${user.handle.toLowerCase()} `) ||
                 hasFlag(chat.attr, ChatAttributes.Announce)
               : false,
         })}
      >
         {hasFlag(chat.attr, ChatAttributes.DirectMessage) ? (
            <div className="row chat-message-private">
               <div>{$t(L.OnlyYouCanSeeThis)}</div>
               <div className="m-icon">lock</div>
            </div>
         ) : null}
         {chat.name === user?.handle ? (
            <div className="row text-small text-desc">
               <div>{new Date(chat.time ?? 0).toLocaleTimeString()}</div>
               <div className="f1"></div>
               <div
                  style={{
                     color: UserColorsMapping[chat.color],
                     fontFamily: getChatFont(chat.attr),
                  }}
                  className={cls(
                     hasFlag(chat.attr, ChatAttributes.KeeperOfOurServer) ? "player-handle-glow" : null,
                  )}
               >
                  {chat.name}
               </div>
               <LazyTippy content={getCountryName(chat.flag)}>
                  <PlayerFlagComponent name={chat.flag} scale={0.625} />
               </LazyTippy>
               {chat.level > 0 ? (
                  <LazyTippy content={AccountLevelNames[chat.level]()}>
                     <AccountLevelComponent level={chat.level} scale={0.15} />
                  </LazyTippy>
               ) : null}
               {hasFlag(chat.attr, ChatAttributes.Supporter) ? (
                  <LazyTippy content={$t(L.AccountSupporter)}>
                     <MiscTextureComponent name="Supporter" scale={0.15} />
                  </LazyTippy>
               ) : null}
               {hasFlag(chat.attr, ChatAttributes.KeeperOfOurServer) ? (
                  <LazyTippy content={$t(L.KeeperOfOurServer)}>
                     <MiscTextureComponent name="Supporter2" scale={0.15} />
                  </LazyTippy>
               ) : null}
               {hasFlag(chat.attr, ChatAttributes.Mod) ? (
                  <LazyTippy content={$t(L.AccountLevelMod)}>
                     <MiscTextureComponent name="AccountLevelMod" scale={0.15} />
                  </LazyTippy>
               ) : null}
            </div>
         ) : (
            <div className="row text-small text-desc">
               <div
                  style={{
                     color: UserColorsMapping[chat.color],
                     fontFamily: getChatFont(chat.attr),
                  }}
                  className={cls(
                     "pointer",
                     hasFlag(chat.attr, ChatAttributes.KeeperOfOurServer) ? "player-handle-glow" : null,
                  )}
                  onClick={(e) => {
                     if (e.ctrlKey) {
                        filterPlayerName(chat.name);
                        showModal(<PlayerTradeModal />);
                        return;
                     }
                     SetChatInput.emit({
                        getContent: (old) => `@${chat.name} ${old}`,
                        channel: chat.channel,
                     });
                  }}
               >
                  {chat.name}
               </div>
               <LazyTippy content={getCountryName(chat.flag)}>
                  <div>
                     <PlayerFlagComponent name={chat.flag} scale={0.625} />
                  </div>
               </LazyTippy>
               {chat.level > 0 ? (
                  <LazyTippy content={AccountLevelNames[chat.level]()}>
                     <AccountLevelComponent level={chat.level} scale={0.15} />
                  </LazyTippy>
               ) : null}
               {hasFlag(chat.attr, ChatAttributes.Supporter) ? (
                  <LazyTippy content={$t(L.AccountSupporter)}>
                     <MiscTextureComponent name="Supporter" scale={0.15} />
                  </LazyTippy>
               ) : null}
               {hasFlag(chat.attr, ChatAttributes.KeeperOfOurServer) ? (
                  <LazyTippy content={$t(L.KeeperOfOurServer)}>
                     <MiscTextureComponent name="Supporter2" scale={0.15} />
                  </LazyTippy>
               ) : null}
               {hasFlag(chat.attr, ChatAttributes.Mod) ? (
                  <LazyTippy content={$t(L.AccountLevelMod)}>
                     <MiscTextureComponent name="AccountLevelMod" scale={0.15} />
                  </LazyTippy>
               ) : null}
               <LazyTippy content={$t(L.BlockXCurrentGameSession, { name: chat.name })}>
                  <div
                     className="m-icon show-on-hover"
                     onClick={() => {
                        showModal(
                           <ConfirmModal
                              title={$t(L.BlockXCurrentGameSession, { name: chat.name })}
                              onConfirm={() => {
                                 BlockedPlayers.add(chat.name);
                                 notifyGameStateUpdate();
                              }}
                           >
                              {html($t(L.BlockXCurrentGameSessionDesc, { name: escapeHtml(chat.name) }))}
                           </ConfirmModal>,
                        );
                     }}
                  >
                     block
                  </div>
               </LazyTippy>
               <div className="f1" />
               <LazyTippy content={$t(L.ShowTradesFrom, { name: chat.name })}>
                  <div
                     className="m-icon show-on-hover"
                     onClick={() => {
                        filterPlayerName(chat.name);
                        showModal(<PlayerTradeModal />);
                     }}
                  >
                     currency_exchange
                  </div>
               </LazyTippy>
               <div>{new Date(chat.time ?? 0).toLocaleTimeString()}</div>
            </div>
         )}
         <div className="chat-message-content">
            <ChatMessageContent chat={chat} onImageLoaded={onImageLoaded} />
         </div>
      </div>
   );
}

const ChatMessage = memo(_ChatMessage, (prev, next) => {
   return prev.user === next.user && prev.chat === next.chat && prev.onImageLoaded === next.onImageLoaded;
});

function LatestMessage({ messages }: { messages: LocalChat[] }): React.ReactNode {
   const options = useGameOptions();
   if (options.chatHideLatestMessage) {
      return null;
   }
   let latestMessage: React.ReactNode = null;
   for (let i = messages.length - 1; i >= 0; --i) {
      const message = messages[i];
      if ("channel" in message) {
         latestMessage = (
            <>
               <span className="text-desc">{message.name}: </span>
               {message.message}
            </>
         );
         break;
      }
   }
   if (latestMessage === null) {
      latestMessage = $t(L.ChatNoMessage);
   }
   return latestMessage;
}

const ChatImageHosts = new Set([
   "i.imgur.com",
   "i.gyazo.com",
   "files.catbox.moe",
   "i.ibb.co",
   "gcdnb.pbrd.co",
   "i.postimg.cc",
]);

export function isWhitelistedChatImage(message: string, allowGif: boolean): boolean {
   let url: URL;
   try {
      url = new URL(message);
   } catch {
      return false;
   }
   // Parse the url instead of using string matching: e.g. "https://host/page.html?.png" must not pass
   if (url.protocol !== "https:" || !ChatImageHosts.has(url.hostname) || url.port !== "") {
      return false;
   }
   if (url.search !== "" || url.hash !== "" || url.username !== "" || url.password !== "") {
      return false;
   }
   const path = url.pathname.toLowerCase();
   return (
      path.endsWith(".jpg") ||
      path.endsWith(".png") ||
      path.endsWith(".jpeg") ||
      (allowGif && path.endsWith(".gif"))
   );
}

const ChatMessageContent = memo(
   function ChatMessageContent({
      chat,
      onImageLoaded,
   }: { chat: IChat; onImageLoaded: () => void }): React.ReactNode {
      const message = chat.message;
      if (chat.level <= AccountLevel.Tribune && !hasFlag(chat.attr, ChatAttributes.Mod)) {
         return message;
      }
      if (isWhitelistedChatImage(message, chat.level >= AccountLevel.Aedile)) {
         return (
            <img
               className="chat-image pointer"
               src={message}
               onClick={() => openUrl(message)}
               onLoad={onImageLoaded}
            />
         );
      }
      return message;
   },
   (p, n) => p.chat === n.chat && p.onImageLoaded === n.onImageLoaded,
);
