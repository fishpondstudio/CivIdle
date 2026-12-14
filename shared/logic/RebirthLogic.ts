import type { City } from "../definitions/CityDefinitions";
import {
   GreatPersonType,
   UpgradeableGreatPersonTypes,
   type GreatPerson,
} from "../definitions/GreatPersonDefinitions";
import { NoPrice, type Material } from "../definitions/MaterialDefinitions";
import type { TechAge } from "../definitions/TechDefinitions";
import {
   AccountLevel,
   AccountLevelGreatPeopleLevel,
   AccountLevelPlayTime,
   type IUser,
} from "../utilities/Database";
import {
   clamp,
   filterOf,
   forEach,
   isNullOrUndefined,
   keysOf,
   reduceOf,
   shuffle,
   WEEK,
} from "../utilities/Helper";
import { getServerNow } from "../utilities/ServerNow";
import { Config } from "./Config";
import type {
   GameOptions,
   GameOptionServer,
   GameState,
   GreatPeopleChoice,
   GreatPeopleChoiceV2,
} from "./GameState";
import { getGameOptions, getGameState } from "./GameStateLogic";
import { Tick } from "./TickLogic";

////////////////////////////////////////////////
// These two functions needed to be kept in sync manually! If you modify any of them, please also change the
// other one!
export function getRebirthGreatPeopleCount(): number {
   return clamp(Math.floor(Math.cbrt(Tick.current.totalValue / 1e6) / 4), 0, Number.POSITIVE_INFINITY);
}

export function getValueRequiredForGreatPeople(count: number): number {
   return Math.pow(4 * count, 3) * 1e6;
}
////////////////////////////////////////////////

export function getGreatPersonThisRunLevel(amount: number): number {
   let result = 0;
   for (let i = 1; i <= amount; ++i) {
      result += 1 / i;
   }
   return result;
}

export function getGreatPersonTotalLevel(
   gp: GreatPerson,
   gs: GameState = getGameState(),
   options: GameOptions = getGameOptions(),
): number {
   return getGreatPersonThisRunLevel(gs.greatPeople[gp] ?? 0) + (options.greatPeople[gp]?.level ?? 0);
}

export function getProgressTowardsNextGreatPerson(): number {
   const greatPeopleCount = getRebirthGreatPeopleCount();
   const previous = getValueRequiredForGreatPeople(greatPeopleCount);
   const progress =
      (Tick.current.totalValue - previous) /
      (getValueRequiredForGreatPeople(greatPeopleCount + 1) - previous);
   return progress;
}

export function getGreatPersonUpgradeCost(gp: GreatPerson, targetLevel: number): number {
   if (gp === "Fibonacci") {
      return getUpgradeCostFib(targetLevel);
   }
   return Math.pow(2, targetLevel - 1);
}

export function getTotalGreatPeopleUpgradeCost(gp: GreatPerson, targetLevel: number): number {
   let result = 0;
   for (let i = 1; i <= targetLevel; ++i) {
      result += getGreatPersonUpgradeCost(gp, i);
   }
   return result;
}

export function getUpgradeCostFib(n: number): number {
   let a = 0;
   let b = 1;
   let c = 1;
   for (let i = 0; i <= n; ++i) {
      c = a + b;
      a = b;
      b = c;
   }
   return a;
}

export function getTribuneUpgradeMaxLevel(age: TechAge): number {
   switch (age) {
      case "BronzeAge":
         return 3;
      case "IronAge":
         return 3;
      case "ClassicalAge":
         return 3;
      case "MiddleAge":
         return 2;
      case "RenaissanceAge":
         return 2;
      case "IndustrialAge":
         return 2;
      default:
         return 1;
   }
}

export function capGreatPeopleForQuaestor(options: GameOptionServer): void {
   forEach(options.greatPeople, (gp, inv) => {
      const def = Config.GreatPerson[gp];
      // A server backup has not been through the client's save migration and can still hold a Great
      // Person that no longer exists
      if (!def) {
         delete options.greatPeople[gp];
         return;
      }
      if (!UpgradeableGreatPersonTypes[def.type]) {
         inv.amount = 0;
         return;
      }
      // This also runs on the server, on data the client sent. The loop below ends only if both values
      // are real numbers: -Infinity never reaches the cap, and for a string `level + 1` appends a digit
      // instead of adding one
      if (!Number.isFinite(inv.level) || inv.level < 0) {
         inv.level = 0;
      }
      if (!Number.isFinite(inv.amount) || inv.amount < 0) {
         inv.amount = 0;
      }
      const maxLevel = getTribuneUpgradeMaxLevel(def.age);
      while (inv.level < maxLevel && inv.amount >= getGreatPersonUpgradeCost(gp, inv.level + 1)) {
         inv.amount -= getGreatPersonUpgradeCost(gp, inv.level + 1);
         ++inv.level;
      }
      if (inv.level >= maxLevel) {
         inv.level = maxLevel;
         inv.amount = 0;
      }
   });
   options.ageWisdom = {};
   options.timelessWisdom = 0;
}

export function makeGreatPeopleFromThisRunPermanent(): void {
   const gs = getGameState();
   forEach(gs.greatPeople, (k, v) => {
      addPermanentGreatPerson(k, v);
   });
}

export function addPermanentGreatPerson(gp: GreatPerson, amount: number): void {
   const options = getGameOptions();
   const inv = options.greatPeople[gp];
   if (inv) {
      inv.amount += amount;
   } else {
      options.greatPeople[gp] =
         Config.GreatPerson[gp].type === GreatPersonType.Normal ||
         Config.GreatPerson[gp].type === GreatPersonType.Adaptive ||
         Config.GreatPerson[gp].type === GreatPersonType.LevelBoost
            ? { level: 1, amount: amount - 1 }
            : { level: 0, amount };
   }
}

export function upgradeAllUpgradeablePermanentGreatPeople(options: GameOptions): void {
   forEach(options.greatPeople, (greatPerson, inventory) => {
      if (!UpgradeableGreatPersonTypes[Config.GreatPerson[greatPerson].type]) {
         return;
      }
      while (inventory.amount >= getGreatPersonUpgradeCost(greatPerson, inventory.level + 1)) {
         inventory.amount -= getGreatPersonUpgradeCost(greatPerson, inventory.level + 1);
         ++inventory.level;
      }
   });
}

export function upgradeAllEligiblePermanentGreatPeople(options: GameOptions): void {
   forEach(options.greatPeople, (greatPerson, inventory) => {
      if (!isEligibleForWisdom(greatPerson)) {
         return;
      }
      while (inventory.amount >= getGreatPersonUpgradeCost(greatPerson, inventory.level + 1)) {
         inventory.amount -= getGreatPersonUpgradeCost(greatPerson, inventory.level + 1);
         ++inventory.level;
      }
   });
}

export function undoAllEligiblePermanentGreatPeople(options: GameOptions): void {
   forEach(options.greatPeople, (greatPerson, inventory) => {
      if (!isEligibleForWisdom(greatPerson)) {
         return;
      }
      inventory.amount += getTotalGreatPeopleUpgradeCost(greatPerson, inventory.level);
      inventory.level = 0;
   });
}

export function rollPermanentGreatPeople(
   totalAmount: number,
   amountPerRoll: number,
   choiceCount: number,
   currentAge: TechAge,
   city: City,
): GreatPeopleChoiceV2[] {
   const result: GreatPeopleChoiceV2[] = [];
   const currentTechAgeIdx = Config.TechAge[currentAge].idx;
   const pool = keysOf(
      filterOf(
         Config.GreatPerson,
         (_, v) =>
            (isNullOrUndefined(v.city) || v.city === city) &&
            Config.TechAge[v.age].idx <= currentTechAgeIdx + 1,
      ),
   );
   let amountLeft = totalAmount;
   let candidates = shuffle([...pool]);
   while (amountLeft > 0) {
      const choices: GreatPerson[] = [];
      while (choices.length < choiceCount) {
         if (candidates.length === 0) {
            candidates = shuffle([...pool]);
         }
         const candidate = candidates.pop();
         if (candidate) {
            choices.push(candidate);
         }
      }
      const amount = clamp(amountPerRoll, 0, amountLeft);
      amountLeft -= amount;
      result.push({ choices, amount });
   }
   return result;
}

export function rollGreatPeopleThisRun(
   ages: Set<TechAge>,
   city: City,
   choiceCount: number,
): GreatPeopleChoiceV2 | null {
   const choices: GreatPeopleChoice = [];
   const pool = shuffle(
      keysOf(
         filterOf(
            Config.GreatPerson,
            (_, v) => (isNullOrUndefined(v.city) || v.city === city) && ages.has(v.age),
         ),
      ),
   );
   if (pool.length < choiceCount) {
      return null;
   }
   for (let i = 0; i < choiceCount; i++) {
      choices.push(pool[i]);
   }
   return { choices, amount: 1 };
}

export const DEFAULT_GREAT_PEOPLE_CHOICE_COUNT = 3;

export function getGreatPeopleChoiceCount(gs: GameState): number {
   const yct = Tick.current.specialBuildings.get("YellowCraneTower");
   if (yct) {
      return 1 + DEFAULT_GREAT_PEOPLE_CHOICE_COUNT;
   }
   return DEFAULT_GREAT_PEOPLE_CHOICE_COUNT;
}

export function getAgeWisdomLevel(age: TechAge, options: GameOptionServer = getGameOptions()): number {
   if (Config.TechAge[age].idx === 0) {
      return 0;
   }
   return (options.ageWisdom[age] ?? 0) + (options.timelessWisdom ?? 0);
}

export function getPermanentGreatPeopleLevel(options: GameOptions): number {
   let level = 0;
   forEach(options.greatPeople, (gp, inv) => {
      level += inv.level;
      if (isEligibleForWisdom(gp)) {
         level += getAgeWisdomLevel(Config.GreatPerson[gp].age, options);
      }
   });
   return level;
}

function getGreatPersonShardTotal(
   gp: GreatPerson,
   inv: { level: number; amount: number },
   options: GameOptionServer,
): number {
   let result = getTotalGreatPeopleUpgradeCost(gp, inv.level) + inv.amount;
   if (isEligibleForWisdom(gp)) {
      result += getTotalWisdomUpgradeCost(gp, options);
      result += getTotalTimelessWisdomUpgradeCost(gp, options);
   }
   return result;
}

export function getPermanentGreatPeopleCount(options: GameOptionServer): number {
   return reduceOf(
      options.greatPeople,
      (prev, gp, inv) => prev + getGreatPersonShardTotal(gp, inv, options),
      0,
   );
}

export function calculateEmpireValue(resource: Material, amount: number): number {
   return NoPrice[resource] ? 0 : amount * (Config.MaterialPrice[resource] ?? 0);
}

export function sortGreatPeople(a: GreatPerson, b: GreatPerson): number {
   const gpa = Config.GreatPerson[a];
   const gpb = Config.GreatPerson[b];
   const diff = Config.TechAge[gpa.age].idx - Config.TechAge[gpb.age].idx;
   if (diff !== 0) {
      return diff;
   }
   return gpa.name().localeCompare(gpb.name());
}

export function getFreeCityThisWeek(): City {
   const candidates: City[] = [];
   forEach(Config.City, (city, def) => {
      if (def.requireSupporterPack) {
         candidates.push(city);
      }
   });
   const week = Math.floor(Date.now() / WEEK);
   return candidates[week % candidates.length];
}

export function isEligibleForWisdom(gp: GreatPerson): boolean {
   const def = Config.GreatPerson[gp];
   if (def.type === GreatPersonType.Normal && !def.city) {
      return true;
   }
   return false;
}

export function getGreatPeopleForWisdom(age: TechAge): GreatPerson[] {
   const result: GreatPerson[] = [];
   forEach(Config.GreatPerson, (gp, def) => {
      if (def.age === age && isEligibleForWisdom(gp)) {
         result.push(gp);
      }
   });
   return result;
}

export function getWisdomUpgradeCost(gp: GreatPerson): number {
   const def = Config.GreatPerson[gp];
   const options = getGameOptions();
   const targetLevel = 1 + (options.ageWisdom[def.age] ?? 0);
   return getTotalGreatPeopleUpgradeCost(gp, targetLevel);
}

function getCumulativeWisdomCost(gp: GreatPerson, level: number): number {
   let result = 0;
   for (let i = 1; i <= level; i++) {
      result += getTotalGreatPeopleUpgradeCost(gp, i);
   }
   return result;
}

export function getTotalWisdomUpgradeCost(gp: GreatPerson, options: GameOptionServer): number {
   return getCumulativeWisdomCost(gp, options.ageWisdom[Config.GreatPerson[gp].age] ?? 0);
}

export function getTimelessWisdomUpgradeCost(
   gp: GreatPerson,
   options: GameOptionServer = getGameOptions(),
): number {
   return getCumulativeWisdomCost(gp, (options.timelessWisdom ?? 0) + 1);
}

export function getTotalTimelessWisdomUpgradeCost(gp: GreatPerson, options: GameOptionServer): number {
   const level = options.timelessWisdom ?? 0;
   let result = 0;
   for (let i = 1; i <= level; i++) {
      result += getCumulativeWisdomCost(gp, i);
   }
   return result;
}

function refundWisdomShards(gp: GreatPerson, amount: number, options: GameOptionServer): void {
   const inv = options.greatPeople[gp];
   if (inv) {
      inv.amount += amount;
   } else {
      options.greatPeople[gp] = { level: 0, amount };
   }
}

export function getAgeWisdomUndoRefund(
   gp: GreatPerson,
   options: GameOptionServer = getGameOptions(),
): number {
   return getTotalGreatPeopleUpgradeCost(gp, options.ageWisdom[Config.GreatPerson[gp].age] ?? 0);
}

export function getTimelessWisdomUndoRefund(
   gp: GreatPerson,
   options: GameOptionServer = getGameOptions(),
): number {
   return getCumulativeWisdomCost(gp, options.timelessWisdom ?? 0);
}

export function undoAgeWisdom(age: TechAge, options: GameOptionServer = getGameOptions()): boolean {
   const level = options.ageWisdom[age] ?? 0;
   if (level <= 0) {
      return false;
   }
   getGreatPeopleForWisdom(age).forEach((gp) => {
      refundWisdomShards(gp, getAgeWisdomUndoRefund(gp, options), options);
   });
   if (level > 1) {
      options.ageWisdom[age] = level - 1;
   } else {
      delete options.ageWisdom[age];
   }
   return true;
}

export function undoTimelessWisdom(options: GameOptionServer = getGameOptions()): boolean {
   const level = options.timelessWisdom ?? 0;
   if (level <= 0) {
      return false;
   }
   forEach(Config.GreatPerson, (gp) => {
      if (isEligibleForWisdom(gp)) {
         refundWisdomShards(gp, getTimelessWisdomUndoRefund(gp, options), options);
      }
   });
   options.timelessWisdom = level - 1;
   return true;
}

export function upgradeAllAgeWisdom(options: GameOptionServer = getGameOptions()): boolean {
   let upgraded = false;
   forEach(Config.TechAge, (age, def) => {
      if (def.idx === 0) {
         return;
      }
      const gps = getGreatPeopleForWisdom(age);
      if (gps.length === 0) {
         return;
      }
      const canUpgrade = () => {
         const level = (options.ageWisdom[age] ?? 0) + 1;
         return gps.every(
            (gp) => (options.greatPeople[gp]?.amount ?? 0) >= getTotalGreatPeopleUpgradeCost(gp, level),
         );
      };
      while (canUpgrade()) {
         const level = (options.ageWisdom[age] ?? 0) + 1;
         gps.forEach((gp) => {
            const inv = options.greatPeople[gp];
            if (inv) {
               inv.amount -= getTotalGreatPeopleUpgradeCost(gp, level);
            }
         });
         options.ageWisdom[age] = level;
         upgraded = true;
      }
   });
   return upgraded;
}

export function undoAllWisdom(options: GameOptionServer = getGameOptions()): boolean {
   let undone = false;
   while (undoTimelessWisdom(options)) {
      undone = true;
   }
   forEach(Config.TechAge, (age) => {
      while (undoAgeWisdom(age, options)) {
         undone = true;
      }
   });
   return undone;
}

export function getMissingGreatPeopleForTimelessWisdom(
   options: GameOptionServer = getGameOptions(),
): Map<GreatPerson, number> {
   const result = new Map<GreatPerson, number>();
   forEach(Config.GreatPerson, (gp) => {
      if (!isEligibleForWisdom(gp)) {
         return;
      }
      const diff = getTimelessWisdomUpgradeCost(gp, options) - (options.greatPeople[gp]?.amount ?? 0);
      if (diff > 0) {
         result.set(gp, diff);
      }
   });
   return result;
}

export function getMissingGreatPeopleForWisdom(age: TechAge): Map<GreatPerson, number> {
   const options = getGameOptions();
   const result = new Map<GreatPerson, number>();
   getGreatPeopleForWisdom(age).forEach((gp) => {
      const currentShards = options.greatPeople[gp]?.amount ?? 0;
      const requiredShards = getWisdomUpgradeCost(gp);
      const diff = requiredShards - currentShards;
      if (diff > 0) {
         result.set(gp, diff);
      }
   });
   return result;
}

export function getEligibleRank(user: IUser): AccountLevel {
   if (user.level <= AccountLevel.Tribune) {
      return AccountLevel.Tribune;
   }
   let level = user.level;
   const greatPeopleLevel = user.heartbeatData?.greatPeopleLevel ?? 0;
   forEach(AccountLevel, (k, v) => {
      if (
         user.totalPlayTime * 1000 >= AccountLevelPlayTime[v] &&
         greatPeopleLevel >= AccountLevelGreatPeopleLevel[v]
      ) {
         if (v > level) {
            level = v;
         }
      }
   });

   return level;
}

export function isBirthday(gp: GreatPerson): boolean {
   const def = Config.GreatPerson[gp];
   const serverNow = getServerNow();
   if (serverNow && def.birthday) {
      const now = new Date(serverNow);
      return def.birthday.getMonth() === now.getMonth() && def.birthday.getDate() === now.getDate();
   }
   return false;
}
