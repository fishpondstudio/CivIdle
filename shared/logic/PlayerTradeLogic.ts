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
   const sellPrice = isOwnKey(Config.MaterialPrice, trade.sellResource)
      ? (Config.MaterialPrice[trade.sellResource] ?? 0)
      : 0;
   const buyPrice = isOwnKey(Config.MaterialPrice, trade.buyResource)
      ? (Config.MaterialPrice[trade.buyResource] ?? 0)
      : 0;
   const amount = (trade.sellAmount * sellPrice) / buyPrice;
   // Unknown resources, a zero price or NaN/Infinity amounts must never produce a range that a
   // comparison could let through, so we return an empty range instead
   if (!Number.isFinite(amount) || !Number.isFinite(range) || amount < 0) {
      return { min: 0, max: 0, amount: 0 };
   }
   return { min: Math.round(amount * (1 - range)), max: Math.round(amount * (1 + range)), amount };
}

/**
 * Structural check of a trade request. This has to be called before any other check on a request that
 * comes from outside: `x < min || x > max` style comparisons are all false for NaN, and msgpack can
 * carry NaN and Infinity.
 */
export function isTradeRequestWellFormed(trade: unknown): trade is IAddTradeRequest {
   if (typeof trade !== "object" || trade === null) {
      return false;
   }
   const { buyResource, sellResource, buyAmount, sellAmount } = trade as Record<string, unknown>;
   if (!isOwnKey(Config.Material, buyResource) || !isOwnKey(Config.Material, sellResource)) {
      return false;
   }
   if (!isOwnKey(Config.MaterialPrice, buyResource) || !isOwnKey(Config.MaterialPrice, sellResource)) {
      return false;
   }
   if (buyResource === sellResource) {
      return false;
   }
   const buyPrice = Config.MaterialPrice[buyResource];
   const sellPrice = Config.MaterialPrice[sellResource];
   if (typeof buyPrice !== "number" || typeof sellPrice !== "number") {
      return false;
   }
   if (!Number.isFinite(buyPrice) || !Number.isFinite(sellPrice) || buyPrice <= 0 || sellPrice <= 0) {
      return false;
   }
   if (typeof buyAmount !== "number" || typeof sellAmount !== "number") {
      return false;
   }
   if (!Number.isFinite(buyAmount) || !Number.isFinite(sellAmount)) {
      return false;
   }
   return buyAmount >= 1 && sellAmount > 0;
}

/**
 * Whether the buy amount of a (well formed) trade is within the price range that the user is allowed to
 * trade at. Written as a positive check so NaN can never pass.
 */
export function isTradePriceInRange(trade: IAddTradeRequest, range: number): boolean {
   if (!isTradeRequestWellFormed(trade)) {
      return false;
   }
   const { min, max } = getBuyAmountRange(trade, range);
   return trade.buyAmount >= min && trade.buyAmount <= max;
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

export function isLandTile(xy: unknown): boolean {
   // Own key only: WorldMap["constructor"] is truthy
   return isOwnKey(WorldMap, xy) && WorldMap[xy] === true;
}

export function isValidSeaTileCost(seaTileCost: unknown): seaTileCost is number {
   return (
      seaTileCost === SEA_TILE_COST_1 || seaTileCost === SEA_TILE_COST_2 || seaTileCost === SEA_TILE_COST_3
   );
}

export function getTotalSeaTileCost(path: string[], seaTileCost: number): number {
   const seaTileCount = path.reduce((prev, xy) => {
      return prev + (isLandTile(xy) ? 0 : 1);
   }, 0);
   if (seaTileCount <= 0) {
      return 0;
   }
   // The cost is supplied by the client on the server side. Only the three real costs are accepted:
   // 0, NaN or a negative number would otherwise mean free (or paid) sea trade
   if (!isValidSeaTileCost(seaTileCost)) {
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
