import type { Material } from "../definitions/MaterialDefinitions";
import type { Tech } from "../definitions/TechDefinitions";
import _WorldMap from "../definitions/WorldMap.json";
import {
   AccountLevel,
   AccountLevelMaxActiveTrades,
   AccountLevelTileCount,
   AccountLevelTradePriceRange,
   MAP_MAX_X,
   TradeTileReservationDays,
   UserAttributes,
   type IAddTradeRequest,
   type IClientMapEntry,
   type IUser,
} from "../utilities/Database";
import { DAY, hasFlag, isOwnKey, WEEK, type IPointData } from "../utilities/Helper";
import type { PartialTabulate } from "../utilities/TypeDefinitions";
import { TypedEvent } from "../utilities/TypedEvent";
import { Config } from "./Config";
import type { GameState } from "./GameState";
import { Tick } from "./TickLogic";

const WorldMap = _WorldMap as Record<string, boolean>;

export function getUserTradePriceRange(user: IUser | null): number {
   return AccountLevelTradePriceRange[user?.level ?? AccountLevel.Tribune];
}

export const ExtraActiveTradePerDLC = 2;

export function getMaxActiveTrades(user: IUser): number {
   let result = AccountLevelMaxActiveTrades[user.level ?? AccountLevel.Tribune];
   if (hasFlag(user.attr, UserAttributes.DLC1)) {
      result += ExtraActiveTradePerDLC;
   }
   if (hasFlag(user.attr, UserAttributes.DLC3)) {
      result += ExtraActiveTradePerDLC;
   }
   return result;
}

export function getBuyAmountRange(trade: IAddTradeRequest, range: number) {
   const amount =
      (trade.sellAmount * (Config.MaterialPrice[trade.sellResource] ?? 0)) /
      (Config.MaterialPrice[trade.buyResource] ?? 0);
   if (!Number.isFinite(amount) || !Number.isFinite(range)) {
      // NaN / Infinity (e.g. a resource without a price, or a NaN amount sent by a modified client) must
      // never produce a range that `buyAmount > max || buyAmount < min` style checks let through
      return { min: Number.POSITIVE_INFINITY, max: Number.NEGATIVE_INFINITY, amount: 0 };
   }
   return { min: Math.round(amount * (1 - range)), max: Math.round(amount * (1 + range)), amount };
}

/**
 * Checks everything about a trade request that does not depend on the player: use this (on the client AND on
 * the server) before anything else. Comparisons with NaN are always false, so `amount < 1` style checks alone
 * let NaN through.
 */
export function isTradeRequestWellFormed(trade: IAddTradeRequest): boolean {
   if (!isOwnKey(Config.Material, trade.buyResource) || !isOwnKey(Config.Material, trade.sellResource)) {
      return false;
   }
   if (trade.buyResource === trade.sellResource) {
      return false;
   }
   if (!Number.isFinite(trade.buyAmount) || !Number.isFinite(trade.sellAmount)) {
      return false;
   }
   return trade.buyAmount >= 1 && trade.sellAmount > 0;
}

export function updateTradeAmount(
   trade: IAddTradeRequest,
   field: "buyAmount" | "sellAmount",
   profit: number | null,
): IAddTradeRequest {
   if (profit === null) {
      return trade;
   }
   if (field === "buyAmount") {
      trade.buyAmount = Math.round(
         (trade.sellAmount * Config.MaterialPrice[trade.sellResource]! * (1 + profit)) /
            Config.MaterialPrice[trade.buyResource]!,
      );
   }
   if (field === "sellAmount") {
      const factor = 1 / (1 + profit);
      let round = Math.round;
      if (factor > 1) {
         round = Math.floor;
      }
      if (factor < 1) {
         round = Math.ceil;
      }
      trade.sellAmount = round(
         (trade.buyAmount * Config.MaterialPrice[trade.buyResource]! * factor) /
            Config.MaterialPrice[trade.sellResource]!,
      );
   }
   return trade;
}

export function getTradePercentage(trade: IAddTradeRequest): number {
   const standardAmount =
      (trade.sellAmount * Config.MaterialPrice[trade.sellResource]!) /
      Config.MaterialPrice[trade.buyResource]!;
   return -(trade.buyAmount - standardAmount) / standardAmount;
}

export function isTileReserved(entry: Pick<IClientMapEntry, "lastSeenAt" | "level">): boolean {
   return Date.now() - entry.lastSeenAt <= TradeTileReservationDays[entry.level] * DAY;
}

export function wrapX(x: number): number {
   return x >= MAP_MAX_X / 2 ? x - MAP_MAX_X / 2 : x + MAP_MAX_X / 2;
}

export function isTradePathValid(path: IPointData[]): boolean {
   for (let i = 0; i < path.length; i++) {
      if (i === 0) {
         continue;
      }
      const current = path[i];
      const prev = path[i - 1];
      const isAdjacent =
         Math.abs(current.x - prev.x) + Math.abs(current.y - prev.y) <= 1 ||
         Math.abs(wrapX(current.x) - wrapX(prev.x)) + Math.abs(current.y - prev.y) <= 1;
      if (!isAdjacent) {
         return false;
      }
   }
   return true;
}

export const DEFAULT_LAND_TILE_COST = 0;
export const SEA_TILE_COST_1 = 0.01;
export const SEA_TILE_COST_2 = 0.005;
export const SEA_TILE_COST_3 = 0.001;

export const SEA_TILE_COSTS = {
   Capitalism: SEA_TILE_COST_3,
   Optics: SEA_TILE_COST_2,
   Geography: SEA_TILE_COST_1,
} satisfies PartialTabulate<Tech>;

const SeaTileCostValues: ReadonlySet<number> = new Set(Object.values(SEA_TILE_COSTS));

export function getSeaTileCost(gs: GameState): number {
   if (gs.unlockedTech.Capitalism) {
      return SEA_TILE_COSTS.Capitalism;
   }
   if (gs.unlockedTech.Optics) {
      return SEA_TILE_COSTS.Optics;
   }
   if (gs.unlockedTech.Geography) {
      return SEA_TILE_COSTS.Geography;
   }
   return -1;
}

export function getTotalSeaTileCost(path: string[], seaTileCost: number): number {
   const seaTileCount = path.reduce((prev, xy) => {
      // Own keys only: "constructor", "toString" etc. are not land tiles
      return prev + (isOwnKey(WorldMap, xy) && WorldMap[xy] ? 0 : 1);
   }, 0);
   if (seaTileCount <= 0) {
      return 0;
   }
   // The cost can come from the client: only the real per-tile costs are accepted (not 0, NaN, or negative)
   if (!SeaTileCostValues.has(seaTileCost)) {
      throw new Error("You cannot trade across the sea");
   }
   return seaTileCount * seaTileCost;
}

export const RequestPathFinderGridUpdate = new TypedEvent<void>();

export function getWeekId(): number {
   return Math.floor(Date.now() / WEEK);
}

export function getVotingTime(): number {
   return (getWeekId() + 1) * WEEK - Date.now();
}

export function hasResourceForPlayerTrade(res: Material): boolean {
   for (const [xy, building] of Tick.current.playerTradeBuildings) {
      if ((building.resources[res] ?? 0) > 0) {
         return true;
      }
   }
   return false;
}

export function getTileFromAccountRank(rank: AccountLevel): number {
   return AccountLevelTileCount[rank];
}

export const TilePointPerHour = 0.005;
export const MaxTilePointTime = 7 * DAY;
