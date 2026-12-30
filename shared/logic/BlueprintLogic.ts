import type { Building } from "../definitions/BuildingDefinitions";
import type { IGrid } from "../utilities/Grid";
import {
   base64ToBytes,
   bytesToBase64,
   clamp,
   isNullOrUndefined,
   keysOf,
   pointToTile,
   sizeOf,
   tileToPoint,
   type Tile,
} from "../utilities/Helper";
import { Hex, type IHex, type IPoint } from "../utilities/Hex";
import {
   applyBuildingDefaults,
   checkBuildingMax,
   isBuildingUpgradable,
   isHeadquarter,
   isNaturalWonder,
} from "./BuildingLogic";
import { Config } from "./Config";
import type { GameOptions, GameState } from "./GameState";
import { getGrid, unlockedBuildings } from "./IntraTickCache";
import {
   BuildingInputMode,
   PRIORITY_MAX,
   PRIORITY_MIN,
   STOCKPILE_CAPACITY_MAX,
   STOCKPILE_CAPACITY_MIN,
   STOCKPILE_MAX_MAX,
   STOCKPILE_MAX_MIN,
   makeBuilding,
   type IBuildingData,
} from "./Tile";

export const BLUEPRINT_RADIUS = 7;
export const MAX_BLUEPRINTS = 25;
export const MAX_BLUEPRINT_NAME_LENGTH = 50;
// `getTotalBuildingCost` packs levels into 11 bits of its cache key, so this has to stay below 2048
export const MAX_BLUEPRINT_LEVEL = 999;
const MAX_BLUEPRINT_IMPORT_LENGTH = 100_000;

// Allowlist on purpose: names come from other players via import, so markup, quotes and invisible or
// text-direction characters are rejected no matter where the name ends up being displayed
const BlueprintNameRegex = /^[\p{L}\p{M}\p{N} _.,:+#()/-]+$/u;
const Base64Regex = /^[A-Za-z0-9+/]+={0,2}$/;

const BuildingSettingKeys = [
   "capacity",
   "productionPriority",
   "constructionPriority",
   "stockpileCapacity",
   "stockpileMax",
   "inputMode",
] as const satisfies (keyof IBuildingData)[];

export const BlueprintSettingKeys = [...BuildingSettingKeys, "level"] as const;

export type BlueprintSettingKey = (typeof BlueprintSettingKeys)[number];
export type BlueprintSettings = Partial<Pick<IBuildingData, BlueprintSettingKey>>;

export interface IBlueprintBuilding {
   q: number;
   r: number;
   type: Building;
   settings?: BlueprintSettings;
}

export interface IBlueprint {
   name: string;
   buildings: IBlueprintBuilding[];
}

export type BlueprintTileStatus = "empty" | "match" | "conflict";

export interface IBlueprintPlacement {
   tile: Tile;
   building: IBlueprintBuilding;
   status: BlueprintTileStatus;
}

export function canAddToBlueprint(building: Building): boolean {
   return !isHeadquarter(building) && !isNaturalWonder(building);
}

function getPossibleCenters(tiles: Tile[], grid: IGrid): IHex[] {
   if (tiles.length === 0) {
      return [];
   }
   const hexes = tiles.map((tile) => grid.gridToHex(tileToPoint(tile)));
   return hexes[0]
      .range(BLUEPRINT_RADIUS)
      .filter((center) => hexes.every((hex) => center.distance(hex) <= BLUEPRINT_RADIUS));
}

export function getBlueprintReach(tiles: Tile[], gs: GameState): Set<Tile> {
   const grid = getGrid(gs);
   const result = new Set<Tile>();
   getPossibleCenters(tiles, grid).forEach((center) => {
      center.forEachInRange(BLUEPRINT_RADIUS, (hex) => {
         const point = grid.hexToGrid(hex);
         if (grid.isValid(point)) {
            result.add(pointToTile(point));
         }
      });
   });
   return result;
}

function getSettings(building: IBuildingData, keys: Set<BlueprintSettingKey>): BlueprintSettings {
   const result: BlueprintSettings = {};
   BuildingSettingKeys.forEach((key) => {
      if (keys.has(key)) {
         result[key] = building[key];
      }
   });
   if (keys.has("level") && isBuildingUpgradable(building.type)) {
      const level = building.status === "completed" ? building.level : building.desiredLevel;
      result.level = clamp(level, 1, MAX_BLUEPRINT_LEVEL);
   }
   return result;
}

export function makeBlueprint(
   name: string,
   tiles: Tile[],
   settingKeys: Set<BlueprintSettingKey>,
   gs: GameState,
): IBlueprint | null {
   const grid = getGrid(gs);
   const hexes = tiles.map((tile) => grid.gridToHex(tileToPoint(tile)));
   let center: IHex | null = null;
   let minDistance = Number.POSITIVE_INFINITY;
   getPossibleCenters(tiles, grid).forEach((candidate) => {
      const distance = hexes.reduce((prev, hex) => prev + candidate.distance(hex), 0);
      if (distance < minDistance) {
         minDistance = distance;
         center = candidate;
      }
   });
   if (!center) {
      return null;
   }

   const buildings: IBlueprintBuilding[] = [];
   for (let i = 0; i < tiles.length; i++) {
      const building = gs.tiles.get(tiles[i])?.building;
      if (!building || !canAddToBlueprint(building.type)) {
         continue;
      }
      const offset = hexes[i].subtract(center);
      const result: IBlueprintBuilding = { q: offset.q, r: offset.r, type: building.type };
      const settings = getSettings(building, settingKeys);
      if (sizeOf(settings) > 0) {
         result.settings = settings;
      }
      buildings.push(result);
   }
   return buildings.length > 0 ? { name, buildings } : null;
}

export function getBlueprintSettingKeys(blueprint: IBlueprint): Set<BlueprintSettingKey> {
   return new Set(
      BlueprintSettingKeys.filter((key) =>
         blueprint.buildings.some((b) => !isNullOrUndefined(b.settings?.[key])),
      ),
   );
}

export function hasUpgradableBuilding(blueprint: IBlueprint): boolean {
   return blueprint.buildings.some((b) => isBuildingUpgradable(b.type));
}

export function isBlueprintLevelValid(level: unknown): level is number {
   return Number.isInteger(level) && isInRange(level, 1, MAX_BLUEPRINT_LEVEL);
}

function isBuildingAvailable(type: Building, gs: GameState): boolean {
   if (!Config.Building[type] || !unlockedBuildings(gs)[type]) {
      return false;
   }
   if (type === "BritishMuseum" && gs.unlockedUpgrades.BritishMuseum) {
      return false;
   }
   return checkBuildingMax(type, gs);
}

export function hasBuildableBuilding(blueprint: IBlueprint, gs: GameState): boolean {
   return blueprint.buildings.some((b) => isBuildingAvailable(b.type, gs));
}

export function getBlueprintPlacements(
   blueprint: IBlueprint,
   center: IPoint,
   rotation: number,
   gs: GameState,
): IBlueprintPlacement[] {
   const grid = getGrid(gs);
   const centerHex = grid.gridToHex(center);
   const availability = new Map<Building, boolean>();
   const result: IBlueprintPlacement[] = [];

   blueprint.buildings.forEach((building) => {
      let offset: IHex = new Hex(building.q, building.r, -building.q - building.r);
      for (let i = 0; i < rotation; i++) {
         offset = offset.rotateRight();
      }
      const point = grid.hexToGrid(centerHex.add(offset));
      if (!grid.isValid(point)) {
         return;
      }
      const tile = pointToTile(point);
      const tileData = gs.tiles.get(tile);
      if (!tileData) {
         return;
      }
      if (tileData.explored && tileData.building?.type === building.type) {
         result.push({ tile, building, status: "match" });
         return;
      }
      let available = availability.get(building.type);
      if (isNullOrUndefined(available)) {
         available = isBuildingAvailable(building.type, gs);
         availability.set(building.type, available);
      }
      if (!available) {
         return;
      }
      const status = tileData.explored && !tileData.building ? "empty" : "conflict";
      result.push({ tile, building, status });
   });
   return result;
}

export function canPlaceBlueprint(placements: IBlueprintPlacement[]): boolean {
   return placements.some((p) => p.status === "empty") && placements.every((p) => p.status !== "conflict");
}

export function placeBlueprint(
   blueprint: IBlueprint,
   center: IPoint,
   rotation: number,
   settingKeys: Set<BlueprintSettingKey>,
   levelOverride: number | null,
   gs: GameState,
   options: GameOptions,
): boolean {
   if (levelOverride !== null && !isBlueprintLevelValid(levelOverride)) {
      return false;
   }
   const placements = getBlueprintPlacements(blueprint, center, rotation, gs);
   if (!canPlaceBlueprint(placements)) {
      return false;
   }
   placements.forEach(({ tile, building, status }) => {
      const tileData = gs.tiles.get(tile);
      if (status !== "empty" || !tileData || !checkBuildingMax(building.type, gs)) {
         return;
      }
      const result = applyBuildingDefaults(makeBuilding({ type: building.type }), options);
      result.desiredLevel = 1;
      BuildingSettingKeys.forEach((key) => {
         const value = building.settings?.[key];
         if (settingKeys.has(key) && !isNullOrUndefined(value)) {
            result[key] = value;
         }
      });
      if (settingKeys.has("level") && isBuildingUpgradable(building.type)) {
         result.desiredLevel = levelOverride ?? building.settings?.level ?? 1;
      }
      tileData.building = result;
   });
   return true;
}

export function normalizeBlueprintName(name: string): string {
   return name.normalize("NFC").trim().replace(/ +/g, " ");
}

export function isBlueprintNameValid(name: string): boolean {
   const normalized = normalizeBlueprintName(name);
   return normalized.length <= MAX_BLUEPRINT_NAME_LENGTH && BlueprintNameRegex.test(normalized);
}

export function isBlueprintNameTaken(name: string, blueprints: IBlueprint[]): boolean {
   const key = normalizeBlueprintName(name).toLowerCase();
   return blueprints.some((b) => normalizeBlueprintName(b.name).toLowerCase() === key);
}

export function getUniqueBlueprintName(name: string, blueprints: IBlueprint[]): string {
   let result = normalizeBlueprintName(name);
   for (let i = 2; isBlueprintNameTaken(result, blueprints); i++) {
      const suffix = ` (${i})`;
      const base = normalizeBlueprintName(name).substring(0, MAX_BLUEPRINT_NAME_LENGTH - suffix.length);
      result = base.trim() + suffix;
   }
   return result;
}

export function exportBlueprint(blueprint: IBlueprint): string {
   return bytesToBase64(new TextEncoder().encode(JSON.stringify(blueprint)));
}

export function importBlueprint(str: string): IBlueprint | null {
   const text = str.trim();
   if (text.length > MAX_BLUEPRINT_IMPORT_LENGTH || !Base64Regex.test(text)) {
      return null;
   }
   try {
      return parseBlueprint(JSON.parse(new TextDecoder().decode(base64ToBytes(text))));
   } catch {
      return null;
   }
}

function parseBlueprint(data: any): IBlueprint | null {
   const maxBuildings = 3 * BLUEPRINT_RADIUS * (BLUEPRINT_RADIUS + 1) + 1;
   if (typeof data?.name !== "string" || !Array.isArray(data.buildings)) {
      return null;
   }
   const name = normalizeBlueprintName(data.name);
   if (!isBlueprintNameValid(name) || data.buildings.length === 0 || data.buildings.length > maxBuildings) {
      return null;
   }

   const positions = new Set<string>();
   const buildings: IBlueprintBuilding[] = [];
   for (const { q, r, type, settings } of data.buildings) {
      if (!Number.isInteger(q) || !Number.isInteger(r) || new Hex(q, r, -q - r).len() > BLUEPRINT_RADIUS) {
         return null;
      }
      if (typeof type !== "string" || !keysOf(Config.Building).includes(type as Building)) {
         return null;
      }
      const position = `${q},${r}`;
      if (positions.has(position) || !canAddToBlueprint(type as Building)) {
         return null;
      }
      positions.add(position);
      const building: IBlueprintBuilding = { q, r, type: type as Building };
      if (settings) {
         const parsed = parseSettings(settings);
         if (!parsed) {
            return null;
         }
         building.settings = parsed;
      }
      buildings.push(building);
   }
   return { name, buildings };
}

const SettingValidators: Record<BlueprintSettingKey, (value: unknown) => boolean> = {
   capacity: (v) => isInRange(v, 0, 1),
   productionPriority: (v) => isInRange(v, PRIORITY_MIN, PRIORITY_MAX),
   constructionPriority: (v) => isInRange(v, PRIORITY_MIN, PRIORITY_MAX),
   stockpileCapacity: (v) => isInRange(v, STOCKPILE_CAPACITY_MIN, STOCKPILE_CAPACITY_MAX),
   stockpileMax: (v) => isInRange(v, STOCKPILE_MAX_MIN, STOCKPILE_MAX_MAX),
   inputMode: (v) => typeof v === "number" && !isNullOrUndefined(BuildingInputMode[v]),
   level: isBlueprintLevelValid,
};

function parseSettings(settings: any): BlueprintSettings | null {
   const result: BlueprintSettings = {};
   for (const key of BlueprintSettingKeys) {
      if (!Object.keys(settings).includes(key)) {
         continue;
      }
      const value = settings[key];
      if (!SettingValidators[key](value)) {
         return null;
      }
      result[key] = value;
   }
   return result;
}

function isInRange(value: unknown, min: number, max: number): boolean {
   return typeof value === "number" && value >= min && value <= max;
}
