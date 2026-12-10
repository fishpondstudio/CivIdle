import { Capacitor, registerPlugin } from "@capacitor/core";
import { decode, encode } from "@msgpack/msgpack";
import type { ServerImpl } from "../../../server/src/Server";
import type { Building } from "../../../shared/definitions/BuildingDefinitions";
import WorldMap from "../../../shared/definitions/WorldMap.json";
import { addPetraOfflineTime } from "../../../shared/logic/BuildingLogic";
import { Config } from "../../../shared/logic/Config";
import { GOOGLE_PLAY_GAMES_CLIENT_ID } from "../../../shared/logic/Constants";
import { PremiumTileTextures, RankUpFlags } from "../../../shared/logic/GameState";
import { checksum, getGameOptions, getGameState } from "../../../shared/logic/GameStateLogic";
import { Tick } from "../../../shared/logic/TickLogic";
import { RpcError, removeTrailingUndefs, rpcClient } from "../../../shared/thirdparty/TRPCClient";
import type {
   AllMessageTypes,
   IBirthdayMessage,
   IChat,
   IChatMessage,
   IClientMapEntry,
   IClientTrade,
   IMapMessage,
   IPendingClaimMessage,
   IPlatformInfo,
   IRPCMessage,
   ITradeMessage,
   IUser,
   IWelcomeMessage,
} from "../../../shared/utilities/Database";
import {
   AccountLevel,
   ChatAttributes,
   MessageType,
   ServerWSErrorCode,
   UserAttributes,
   type ChatChannel,
} from "../../../shared/utilities/Database";
import { isSaveOwner, vacuumChat } from "../../../shared/utilities/DatabaseShared";
import {
   SECOND,
   WEEK,
   clamp,
   escapeHtml,
   forEach,
   formatNumber,
   hasFlag,
   isOwnKey,
   mapSafeAdd,
   shuffle,
   uuid4,
} from "../../../shared/utilities/Helper";
import { srand } from "../../../shared/utilities/Random";
import { setServerNow } from "../../../shared/utilities/ServerNow";
import { TypedEvent } from "../../../shared/utilities/TypedEvent";
import { $t, L } from "../../../shared/utilities/i18n";
import { saveGame } from "../Global";
import { RequestPendingClaimUpdate } from "../logic/PendingClaim";
import { getBuildNumber, getVersion } from "../logic/Version";
import { showHTMLToast, showModal } from "../ui/GlobalModal";
import { SupporterPackModal } from "../ui/SupporterPackModal";
import { idbGet, idbSet } from "../utilities/BrowserStorage";
import { makeObservableHook } from "../utilities/Hook";
import { playBubble, playKaching } from "../visuals/Sound";
import { SteamClient, isSteam } from "./SteamClient";

let user: IUser | null = null;
let platformInfo: IPlatformInfo | null = null;

export const OnUserChanged = new TypedEvent<IUser | null>();
export const OnBirthdaysChanged = new TypedEvent<Record<string, { month: number; day: number }>>();
export const OnPlatformInfoChanged = new TypedEvent<IPlatformInfo | null>();
export const OnChatMessage = new TypedEvent<LocalChat[]>();
export const OnTradeChanged = new TypedEvent<IClientTrade[]>();
export const OnPlayerMapChanged = new TypedEvent<Map<string, IClientMapEntry>>();
export const OnPlayerMapMessage = new TypedEvent<IMapMessage>();

export interface PlayGamesPlugin {
   requestServerSideAccess: (opt: { clientId: string }) => Promise<{ serverAuthToken: string }>;
}

export interface GameCenterPlugin {
   getAuthTicket: () => Promise<{ ticket: string }>;
}

const PlayGames = registerPlugin<PlayGamesPlugin>("PlayGames");
const GameCenter = registerPlugin<GameCenterPlugin>("GameCenter");

export interface IClientChat extends IChat {
   id: number;
}

export type LocalChat = IClientChat;

let chatMessages: LocalChat[] = [];
const trades: Map<string, IClientTrade> = new Map();
const playerMap: Map<string, IClientMapEntry> = new Map();
let birthdays: Record<string, { month: number; day: number }> = {};

export function getBirthdays(): Record<string, { month: number; day: number }> {
   return birthdays;
}

export function getPlayerMap(): Map<string, IClientMapEntry> {
   return playerMap;
}

let ws: WebSocket | null = null;

export function isConnected(): boolean {
   return ws?.readyState === WebSocket.OPEN;
}

export const client = rpcClient<ServerImpl>({
   request: (method: string, params: any[]) => {
      return new Promise((resolve, reject) => {
         if (!ws || ws.readyState !== WebSocket.OPEN) {
            return reject("WebSocket is not ready yet");
         }
         const id = ++requestId;
         const request = {
            jsonrpc: "2.0",
            id: id,
            method,
            params: removeTrailingUndefs(params),
         };
         ws.send(encode(request) as BufferSource);
         rpcRequests[id] = { resolve, reject, time: Date.now() };
      });
   },
});

function getServerAddress(): string {
   if (import.meta.env.DEV) {
      const url = new URLSearchParams(window.location.search);
      return url.get("server") ?? "ws://localhost:8000";
   }
   if (getGameOptions().useMirrorServer) {
      return "wss://us.cividle.com";
   }
   return "wss://de.cividle.com";
}

export function getTrades(): IClientTrade[] {
   return Array.from(trades.values()).filter((trade) => {
      if (isOwnKey(Config.Material, trade.buyResource) && isOwnKey(Config.Material, trade.sellResource)) {
         return true;
      }
      return false;
   });
}

export function getTradeCount(): number {
   return trades.size;
}

export const usePlayerMap = makeObservableHook(OnPlayerMapChanged, () => playerMap);
export const useChatMessages = makeObservableHook(OnChatMessage, () => chatMessages);
export const useTrades = makeObservableHook(OnTradeChanged, getTrades);
export const useBirthdays = makeObservableHook(OnBirthdaysChanged, getBirthdays);
export const useUser = makeObservableHook(OnUserChanged, getUser);
export const usePlatformInfo = makeObservableHook(OnPlatformInfoChanged, getPlatformInfo);

export function getUser(): IUser | null {
   return user;
}

export function getPlatformInfo(): IPlatformInfo | null {
   return platformInfo;
}

export function isOnlineUser(): boolean {
   if (import.meta.env.DEV) {
      return true;
   }
   return (user?.level ?? AccountLevel.Tribune) > AccountLevel.Tribune;
}

export function getUserLevel(): AccountLevel {
   return user?.level ?? AccountLevel.Tribune;
}

const _chatIds = new Map<ChatChannel | "System", number>();

export function addSystemMessage(message: string): void {
   // Command output contains data from the server and from other players (handles, JSON). Everything is
   // escaped, the only markup that is kept is a bare <code> / </code>
   const safe = escapeHtml(String(message)).replace(/&lt;(\/?)code&gt;/g, "<$1code>");
   showHTMLToast(safe, Number.POSITIVE_INFINITY, "command");
}

export function clearSystemMessages(): void {
   chatMessages = chatMessages.filter((c) => "channel" in c);
   OnChatMessage.emit(chatMessages);
}

export const TileBuildings: Map<string, Building> = new Map();
export const OnTileBuildingsChanged = new TypedEvent<void>();

const TileBuildingsSeed = "TileBuildingsSeed";
let weekId = 0;

export async function populateTileBuildings() {
   if (TileBuildings.size <= 0) {
      weekId = 0;
   }
   const currentWeek = Math.floor(Date.now() / WEEK);
   if (!ws || weekId === currentWeek) {
      return;
   }
   weekId = currentWeek;
   const buildings = await client.getBuildings();
   const rand = srand(TileBuildingsSeed);
   let i = 0;
   forEach(WorldMap, (xy) => {
      TileBuildings.set(xy, buildings[i++ % buildings.length]);
      if (i >= buildings.length) {
         shuffle(buildings, rand);
         i = 0;
      }
   });
   OnTileBuildingsChanged.emit();
}

export const CLIENT_ID = "CIVIDLE_CLIENT_ID";

let reconnect = 0;
let isReconnecting = false;
let requestId = 0;
// biome-ignore lint/complexity/noBannedTypes: <explanation>
const rpcRequests: Record<number, { resolve: Function; reject: Function; time: number }> = {};

let steamTicket: string | null = null;
let steamTicketTime = 0;

export const BlockedPlayers = new Set<string>();

export async function connectWebSocket(): Promise<IWelcomeMessage> {
   const platform = Capacitor.getPlatform();
   if (isSteam()) {
      if (!steamTicket || Date.now() - steamTicketTime > 30 * SECOND) {
         steamTicket = await SteamClient.getAuthSessionTicket();
         steamTicketTime = Date.now();
      }
      const steamId = await SteamClient.getSteamId();
      if (!getGameOptions().userId) {
         getGameOptions().userId = `steam:${steamId}`;
      }
      const params = [
         `appId=${await SteamClient.getAppId()}`,
         `ticket=${steamTicket}`,
         "platform=steam",
         `steamId=${steamId}`,
         `userId=${getGameOptions().userId}`,
         `version=${getVersion()}`,
         `build=${getBuildNumber()}`,
         `gameId=${getGameState().id}`,
         `hash=${await SteamClient.getChecksum()}`,
         `checksum=${checksum.expected}${checksum.actual}`,
      ];
      ws = new WebSocket(`${getServerAddress()}/?${params.join("&")}`);
   } else if (platform === "android") {
      const token = await PlayGames.requestServerSideAccess({
         clientId: GOOGLE_PLAY_GAMES_CLIENT_ID,
      });
      const params = [
         `ticket=${token.serverAuthToken}`,
         "platform=android",
         `version=${getVersion()}`,
         `build=${getBuildNumber()}`,
         `userId=${getGameOptions().userId ?? ""}`,
         `gameId=${getGameState().id}`,
         `checksum=${checksum.expected}${checksum.actual}`,
      ];
      ws = new WebSocket(`${getServerAddress()}/?${params.join("&")}`);
   } else if (platform === "ios") {
      const result = await GameCenter.getAuthTicket();
      const params = [
         `ticket=${result.ticket}`,
         "platform=ios",
         `version=${getVersion()}`,
         `build=${getBuildNumber()}`,
         `userId=${getGameOptions().userId ?? ""}`,
         `gameId=${getGameState().id}`,
         `checksum=${checksum.expected}${checksum.actual}`,
      ];
      ws = new WebSocket(`${getServerAddress()}/?${params.join("&")}`);
   } else {
      if (!getGameOptions().userId) {
         getGameOptions().userId = `web:${uuid4()}`;
      }

      let key = await idbGet<string>(CLIENT_ID);

      if (!key) {
         key = uuid4();
         await idbSet(CLIENT_ID, key);
      }

      const params = [
         `ticket=${key}`,
         "platform=web",
         `version=${getVersion()}`,
         `build=${getBuildNumber()}`,
         `userId=${getGameOptions().userId}`,
         `gameId=${getGameState().id}`,
         `checksum=${checksum.expected}${checksum.actual}`,
      ];
      ws = new WebSocket(`${getServerAddress()}/?${params.join("&")}`);
   }

   if (!ws) {
      return Promise.reject("Failed to initialize WebSocket");
   }

   ws.binaryType = "arraybuffer";

   let resolve: ((v: IWelcomeMessage) => void) | null = null;
   let reject: ((e: any) => void) | null = null;

   const promise = new Promise<IWelcomeMessage>((resolve_, reject_) => {
      resolve = resolve_;
      reject = reject_;
   });

   ws.onmessage = (e) => {
      const message = decode(e.data as ArrayBuffer) as AllMessageTypes;
      const type = message.type as MessageType;
      const options = getGameOptions();
      switch (type) {
         case MessageType.Chat: {
            const c = message as IChatMessage;
            if (c.flush) {
               chatMessages = c.chat.map((c) => ({ ...c, id: mapSafeAdd(_chatIds, c.channel, 1) }));
            } else {
               c.chat.forEach((m) => {
                  const mentionsMe =
                     user &&
                     !BlockedPlayers.has(m.name) &&
                     m.message.toLowerCase().includes(`@${user.handle.toLowerCase()}`);
                  const isAnnounce =
                     hasFlag(m.attr, ChatAttributes.Announce) && options.chatChannels.has(m.channel);
                  if (mentionsMe || isAnnounce) {
                     playBubble();
                     showHTMLToast(escapeHtml(`${m.name}: ${m.message}`));
                  }
                  chatMessages.push({ ...m, id: mapSafeAdd(_chatIds, m.channel, 1) });
               });
            }
            chatMessages = vacuumChat(chatMessages);
            OnChatMessage.emit(chatMessages);
            break;
         }
         case MessageType.Welcome: {
            const w = message as IWelcomeMessage;
            user = w.user;
            if (!options.userId) {
               options.userId = user.userId;
            }
            if (hasFlag(user.attr, UserAttributes.DLC1) && !options.supporterPackPurchased) {
               showModal(<SupporterPackModal />);
            }
            if (isSaveOwner(w.platformInfo, w.user)) {
               switch (options.rankUpFlags) {
                  case RankUpFlags.Unset:
                     if (user.level <= AccountLevel.Tribune) {
                        options.rankUpFlags = RankUpFlags.NotUpgraded;
                     } else {
                        options.rankUpFlags = RankUpFlags.Upgraded;
                     }
                     break;
                  case RankUpFlags.NotUpgraded:
                     if (
                        !hasFlag(user.attr, UserAttributes.OverrideRankUp) &&
                        user.level > AccountLevel.Tribune
                     ) {
                        client.resetRank();
                     }
                     break;
                  case RankUpFlags.Upgraded:
                     break;
               }
            }
            saveGame().catch(console.error);
            OnUserChanged.emit(user);
            platformInfo = w.platformInfo;
            OnPlatformInfoChanged.emit(platformInfo);
            const tick = getGameState().tick;
            const offlineTicks = clamp(w.lastGameTick + w.offlineTime - tick, 0, Number.POSITIVE_INFINITY);
            const gs = getGameState();
            gs.clientOfflineSec += (Date.now() - gs.lastClientTickAt) / SECOND;
            gs.lastClientTickAt = Date.now();
            console.log(
               "[WelcomeMessage]",
               "CurrentTick:",
               tick,
               "OfflineTicks:",
               offlineTicks,
               "ClientOfflineSec:",
               gs.clientOfflineSec,
               "OfflineTime:",
               w.offlineTime,
            );
            setServerNow(w.now);
            w.offlineTime = Math.min(w.offlineTime, offlineTicks, gs.clientOfflineSec);
            gs.clientOfflineSec -= w.offlineTime;
            resolve?.(w);
            RequestPendingClaimUpdate.emit();
            break;
         }
         case MessageType.Trade: {
            const tm = message as ITradeMessage;
            if (tm.upsert) {
               tm.upsert.forEach((trade) => {
                  trades.set(trade.id, trade);
               });
            }
            if (tm.remove) {
               tm.remove.forEach((id) => {
                  trades.delete(id);
               });
            }
            OnTradeChanged.emit(getTrades());
            break;
         }
         case MessageType.Map: {
            const m = message as IMapMessage;
            if (m.upsert) {
               // City and tech age come from the other player's client. An unknown value would throw in
               // every place that looks it up in Config, so it is dropped here, before anyone sees it
               forEach(m.upsert, (xy, entry) => {
                  if (!isOwnKey(Config.City, entry.city)) {
                     entry.city = undefined;
                  }
                  if (!isOwnKey(Config.TechAge, entry.techAge)) {
                     entry.techAge = undefined;
                  }
               });
            }
            OnPlayerMapMessage.emit(m);
            if (m.upsert) {
               forEach(m.upsert, (xy, entry) => {
                  playerMap.set(xy, entry);
               });
            }
            if (m.remove) {
               m.remove.forEach((xy) => {
                  playerMap.delete(xy);
               });
            }
            OnPlayerMapChanged.emit({ ...playerMap });
            break;
         }
         case MessageType.PendingClaim: {
            const r = message as IPendingClaimMessage;
            if (user && r.claims[user.userId]) {
               if (getGameOptions().tradeFilledSound) {
                  playKaching();
               }
               showHTMLToast($t(L.PlayerTradeClaimAvailable, { count: r.claims[user.userId] }));
               RequestPendingClaimUpdate.emit();
            }
            break;
         }
         case MessageType.RPC: {
            const r = message as IRPCMessage;
            handleRpcResponse(r.data);
            break;
         }
         case MessageType.Birthday: {
            const b = message as IBirthdayMessage;
            birthdays = b.birthdays;
            OnBirthdaysChanged.emit(birthdays);
            break;
         }
      }
   };

   ws.onopen = () => {
      reconnect = 0;
   };

   ws.onclose = (ev) => {
      ws = null;
      user = null;
      OnUserChanged.emit(null);
      console.log("WebSocket connection closed. Code:", ev.code);
      switch (ev.code) {
         case ServerWSErrorCode.BadRequest:
         case ServerWSErrorCode.NotAllowed:
         case ServerWSErrorCode.Background:
            break;
         case ServerWSErrorCode.InvalidTicket:
            steamTicket = null;
            retryConnect();
            break;
         default:
            retryConnect();
            break;
      }
      reject?.(ev);
      for (const id in rpcRequests) {
         rpcRequests[id].reject(new Error("WebSocket closed during request"));
         delete rpcRequests[id];
      }
   };

   return promise;
}

export async function reconnectWebSocket() {
   if (ws || isReconnecting) {
      return;
   }
   isReconnecting = true;
   try {
      const message = await connectWebSocket();
      convertOfflineTimeToWarp(message);
   } catch (e) {
      if (e instanceof CloseEvent) {
         // No need to reconnect here as on `onclose` already handles reconnection.
      } else {
         retryConnect();
      }
   } finally {
      isReconnecting = false;
   }
}

let retryTimer: ReturnType<typeof setTimeout> | undefined;

function retryConnect() {
   const time = Math.min(2 ** reconnect++ * SECOND, 16 * SECOND);
   console.log(`retryConnect: will retry websocket connect in ${formatNumber(time / SECOND)}s`);
   retryTimer = setTimeout(reconnectWebSocket, time);
}

export function disconnectWebSocket() {
   clearTimeout(retryTimer);
   ws?.close(ServerWSErrorCode.Background);
   reconnect = 0;
}

export function convertOfflineTimeToWarp(w: IWelcomeMessage): void {
   const { offlineTime } = w;
   console.log("[convertOfflineTimeToWarp] offlineTime:", offlineTime);
   if (offlineTime >= 60) {
      playBubble();
      showHTMLToast($t(L.PetraOfflineTimeReconciliation, { count: offlineTime }));
      addPetraOfflineTime(offlineTime, getGameState());
   }
}

function handleRpcResponse(response: any) {
   if (!response || !response.id) {
      throw new Error(`Invalid RPC Response received: ${response}`);
   }
   if (!rpcRequests[response.id]) {
      throw new Error(`RPC Request ${response.id} is already handled`);
   }
   const { resolve, reject } = rpcRequests[response.id];
   delete rpcRequests[response.id];
   const { result, error } = response;
   if (error) {
      const { code, message, data } = error;
      reject(new RpcError(message, code, data));
   }
   resolve(result);
}

OnUserChanged.on((user) => {
   if (!user) {
      return;
   }
   if (PremiumTileTextures[getGameOptions().tileTexture] && !hasFlag(user.attr, UserAttributes.DLC1)) {
      getGameOptions().tileTexture = "Tile1";
      return;
   }
});

export function isAllyWith(tile: IClientMapEntry): boolean {
   if (!user) {
      return false;
   }
   if (!tile.city) {
      return false;
   }
   if (Tick.current.specialBuildings.has("LakeLouise")) {
      return true;
   }
   return tile.city === getGameState().city;
}
