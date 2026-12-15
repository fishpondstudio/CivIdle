import { SUPERINTEL_BASE_SCIENCE_COST } from "../logic/Constants";
import { formatNumber, formatPercent } from "../utilities/Helper";
import type { PartialSet, PartialTabulate } from "../utilities/TypeDefinitions";
import { $t, L } from "../utilities/i18n";
import type { Deposit, Material } from "./MaterialDefinitions";

export enum BuildingSpecial {
   HQ = 0,
   WorldWonder = 1,
   NaturalWonder = 2,
}

export const DinosaurProvincialParkPercent = 0.15;

export interface IBuildingDefinition {
   name: () => string;
   input: PartialTabulate<Material>;
   construction?: PartialTabulate<Material>;
   output: PartialTabulate<Material>;
   vision?: number;
   deposit?: PartialSet<Deposit>;
   power?: true;
   max?: number;
   wikipedia?: string;
   desc?: () => string;
   special?: BuildingSpecial;
}

export const BuildingDefaultVisionRange = 2;

export class BuildingDefinitions {
   // #region Workers ////////////////////////////////////////////////////////////////////////////////////////
   Hut: IBuildingDefinition = {
      name: () => $t(L.Hut),
      input: {},
      output: { Worker: 1 },
      construction: { Wood: 1 },
   };
   House: IBuildingDefinition = {
      name: () => $t(L.House),
      input: { Wheat: 1, Water: 1 },
      output: { Worker: 6 },
      construction: { Wood: 1, Stone: 1, Water: 1 },
   };
   Apartment: IBuildingDefinition = {
      name: () => $t(L.Apartment),
      input: { Cheese: 1, Meat: 2, Bread: 1 },
      output: { Worker: 84 },
      construction: { Brick: 1, Cheese: 1, Meat: 1, Bread: 1 },
   };
   Condo: IBuildingDefinition = {
      name: () => $t(L.Condo),
      input: { Pizza: 3 },
      output: { Worker: 510 },
      construction: { ReinforcedConcrete: 3, Steel: 1 },
   };
   Penthouse: IBuildingDefinition = {
      name: () => $t(L.Penthouse),
      input: { Bond: 1 },
      output: { Worker: 4358 },
   };
   // #endregion /////////////////////////////////////////////////////////////////////////////////////////////

   // #region Resources //////////////////////////////////////////////////////////////////////////////////////
   WheatFarm: IBuildingDefinition = {
      name: () => $t(L.WheatFarm),
      input: {},
      output: { Wheat: 1 },
      construction: { Wood: 1 },
   };
   StoneQuarry: IBuildingDefinition = {
      name: () => $t(L.StoneQuarry),
      input: {},
      deposit: { Stone: true },
      output: { Stone: 1 },
      construction: { Wood: 1 },
   };
   LoggingCamp: IBuildingDefinition = {
      name: () => $t(L.LoggingCamp),
      input: {},
      deposit: { Wood: true },
      output: { Wood: 1 },
      construction: { Stone: 1 },
   };
   Aqueduct: IBuildingDefinition = {
      name: () => $t(L.Aqueduct),
      input: {},
      deposit: { Water: true },
      output: { Water: 1 },
      construction: { Stone: 1 },
   };
   IronMiningCamp: IBuildingDefinition = {
      name: () => $t(L.IronMiningCamp),
      input: {},
      deposit: { Iron: true },
      output: { Iron: 1 },
      construction: { Brick: 1 },
   };
   CopperMiningCamp: IBuildingDefinition = {
      name: () => $t(L.CopperMiningCamp),
      input: {},
      deposit: { Copper: true },
      output: { Copper: 1 },
      construction: { Stone: 1, Wood: 1 },
   };

   CoalMine: IBuildingDefinition = {
      name: () => $t(L.CoalMine),
      input: {},
      deposit: { Coal: true },
      output: { Coal: 1 },
      construction: { Iron: 1, Brick: 1, Lumber: 1 },
   };

   Sandpit: IBuildingDefinition = {
      name: () => $t(L.Sandpit),
      input: {},
      output: { Sand: 1 },
      construction: { Wood: 1 },
   };

   GoldMiningCamp: IBuildingDefinition = {
      name: () => $t(L.GoldMiningCamp),
      input: {},
      deposit: { Gold: true },
      output: { Gold: 1 },
      construction: { Brick: 1, Copper: 1 },
   };

   UraniumMine: IBuildingDefinition = {
      name: () => $t(L.UraniumMine),
      input: {},
      deposit: { Uranium: true },
      output: { Uranium: 1 },
      construction: { ReinforcedConcrete: 1, Tool: 1 },
   };

   UraniumEnrichmentPlant: IBuildingDefinition = {
      name: () => $t(L.UraniumEnrichmentPlant),
      input: { Uranium: 10 },
      output: { NuclearFuelRod: 1 },
      construction: { ReinforcedConcrete: 4, Steel: 5 },
      power: true,
   };

   FusionFuelPlant: IBuildingDefinition = {
      name: () => $t(L.FusionFuelPlant),
      input: { NuclearFuelRod: 10 },
      output: { FusionFuel: 1 },
      power: true,
   };

   OilWell: IBuildingDefinition = {
      name: () => $t(L.OilWell),
      input: {},
      deposit: { Oil: true },
      output: { Oil: 1 },
      construction: { Brick: 1, Tool: 1, Sand: 1 },
   };

   NaturalGasWell: IBuildingDefinition = {
      name: () => $t(L.NaturalGasWell),
      input: {},
      deposit: { NaturalGas: true },
      output: { NaturalGas: 1 },
      construction: { Brick: 1, Tool: 1, Lumber: 1 },
   };

   AluminumSmelter: IBuildingDefinition = {
      name: () => $t(L.AluminumSmelter),
      input: {},
      deposit: { Aluminum: true },
      output: { Aluminum: 1 },
      construction: { Tool: 1, Brick: 1, Lumber: 1 },
   };

   WindTurbine: IBuildingDefinition = {
      name: () => $t(L.WindTurbine),
      input: {},
      output: { Power: 1 },
      construction: { ReinforcedConcrete: 1 },
   };

   CoalPowerPlant: IBuildingDefinition = {
      name: () => $t(L.CoalPowerPlant),
      input: { Coal: 1 },
      output: { Power: 1 },
      construction: { Lumber: 5, Brick: 4 },
   };

   GasPowerPlant: IBuildingDefinition = {
      name: () => $t(L.GasPowerPlant),
      input: { NaturalGas: 2 },
      output: { Power: 3 },
      construction: { Concrete: 2 },
   };

   HydroDam: IBuildingDefinition = {
      name: () => $t(L.HydroDam),
      input: {},
      deposit: { Water: true },
      output: { Water: 1, Power: 2 },
      construction: { Dynamite: 1, ReinforcedConcrete: 1 },
   };

   NuclearPowerPlant: IBuildingDefinition = {
      name: () => $t(L.NuclearPowerPlant),
      input: { NuclearFuelRod: 2 },
      output: { Power: 65 },
      construction: { ReinforcedConcrete: 16, Steel: 16 },
   };

   FusionPowerPlant: IBuildingDefinition = {
      name: () => $t(L.FusionPowerPlant),
      input: { FusionFuel: 2 },
      output: { Power: 1140 },
   };
   // #endregion /////////////////////////////////////////////////////////////////////////////////////////////

   // #region Military ///////////////////////////////////////////////////////////////////////////////////////
   SwordForge: IBuildingDefinition = {
      name: () => $t(L.SwordForge),
      input: { Tool: 2 },
      output: { Sword: 1 },
      construction: { Tool: 1, Brick: 1, Copper: 2 },
   };
   Armory: IBuildingDefinition = {
      name: () => $t(L.Armory),
      input: { Tool: 2 },
      output: { Armor: 1 },
      construction: { Tool: 1, Brick: 1, Iron: 1, Wood: 1 },
   };
   ChariotWorkshop: IBuildingDefinition = {
      name: () => $t(L.ChariotWorkshop),
      input: { Horse: 2, Lumber: 2, Copper: 1 },
      output: { Chariot: 1 },
      construction: { Horse: 1, Copper: 1, Lumber: 2, Brick: 2 },
   };
   KnightCamp: IBuildingDefinition = {
      name: () => $t(L.KnightCamp),
      input: { Horse: 1, Armor: 1, Sword: 1 },
      output: { Knight: 1 },
   };
   CannonWorkshop: IBuildingDefinition = {
      name: () => $t(L.CannonWorkshop),
      input: { Iron: 2, Wood: 1, Tool: 1 },
      output: { Cannon: 1 },
      construction: { Iron: 1, Wood: 1, Tool: 1, Brick: 1, Stone: 1 },
   };
   GunpowderMill: IBuildingDefinition = {
      name: () => $t(L.GunpowderMill),
      input: { Wood: 1, Coal: 1 },
      output: { Gunpowder: 1 },
      construction: { Stone: 1, Coal: 1 },
   };
   DynamiteWorkshop: IBuildingDefinition = {
      name: () => $t(L.DynamiteWorkshop),
      input: { Wheat: 1, Gunpowder: 1, Coal: 1 },
      output: { Dynamite: 1 },
      construction: { Stone: 2, Gunpowder: 1, Coal: 1 },
   };
   SiegeWorkshop: IBuildingDefinition = {
      name: () => $t(L.SiegeWorkshop),
      input: { Lumber: 2, Iron: 2, Tool: 1 },
      output: { SiegeRam: 1 },
      construction: { Lumber: 2, Iron: 1, Brick: 1, Tool: 1, Stone: 1 },
   };
   CaravelBuilder: IBuildingDefinition = {
      name: () => $t(L.CaravelBuilder),
      input: { Lumber: 5, Cloth: 2, Tool: 2 },
      output: { Caravel: 1 },
      construction: { Lumber: 5, Marble: 1, Brick: 2, Tool: 2 },
   };
   GalleonBuilder: IBuildingDefinition = {
      name: () => $t(L.GalleonBuilder),
      input: { Caravel: 1, Sword: 1, SiegeRam: 1, Armor: 1 },
      output: { Galleon: 1 },
   };
   FrigateBuilder: IBuildingDefinition = {
      name: () => $t(L.FrigateBuilder),
      input: { Galleon: 1, Knight: 1, Cannon: 1, Lens: 1 },
      output: { Frigate: 1 },
   };
   RifleFactory: IBuildingDefinition = {
      name: () => $t(L.RifleFactory),
      input: { Gunpowder: 5, Tool: 5 },
      output: { Rifle: 1 },
   };
   GatlingGunFactory: IBuildingDefinition = {
      name: () => $t(L.GatlingGunFactory),
      input: { Rifle: 1, Gunpowder: 5 },
      output: { GatlingGun: 1 },
   };
   ArtilleryFactory: IBuildingDefinition = {
      name: () => $t(L.ArtilleryFactory),
      input: { GatlingGun: 1, Dynamite: 1, Aluminum: 5 },
      output: { Artillery: 1 },
   };
   IroncladBuilder: IBuildingDefinition = {
      name: () => $t(L.IroncladBuilder),
      input: { GatlingGun: 1, Rifle: 1, Frigate: 1 },
      output: { Ironclad: 1 },
   };
   BattleshipBuilder: IBuildingDefinition = {
      name: () => $t(L.BattleshipBuilder),
      input: { Ironclad: 1, Artillery: 1, Cable: 5, Steel: 5, Aluminum: 5 },
      output: { Battleship: 1 },
      power: true,
   };
   TankFactory: IBuildingDefinition = {
      name: () => $t(L.TankFactory),
      input: { Engine: 1, Steel: 10, Cannon: 1, GatlingGun: 1 },
      output: { Tank: 1 },
   };
   BiplaneFactory: IBuildingDefinition = {
      name: () => $t(L.BiplaneFactory),
      input: { Engine: 1, Steel: 1, Lens: 1, Petrol: 5 },
      output: { Biplane: 1 },
   };
   RocketFactory: IBuildingDefinition = {
      name: () => $t(L.RocketFactory),
      input: { Engine: 1, Artillery: 1, Steel: 5, Cable: 5, Petrol: 10 },
      output: { Rocket: 1 },
      power: true,
   };
   AtomicFacility: IBuildingDefinition = {
      name: () => $t(L.AtomicFacility),
      input: { Dynamite: 10, Uranium: 10 },
      output: { AtomicBomb: 1 },
      power: true,
   };
   FighterJetPlant: IBuildingDefinition = {
      name: () => $t(L.FighterJetPlant),
      input: { Airplane: 1, Artillery: 1 },
      output: { FighterJet: 2 },
      power: true,
   };
   AircraftCarrierYard: IBuildingDefinition = {
      name: () => $t(L.AircraftCarrierYard),
      input: { Battleship: 1, FighterJet: 10 },
      output: { AircraftCarrier: 1 },
      power: true,
   };
   SubmarineYard: IBuildingDefinition = {
      name: () => $t(L.SubmarineYard),
      input: { Ironclad: 2 },
      output: { Submarine: 1 },
      power: true,
   };
   NuclearSubmarineYard: IBuildingDefinition = {
      name: () => $t(L.NuclearSubmarineYard),
      input: { Submarine: 2, NuclearMissile: 2 },
      output: { NuclearSubmarine: 1 },
      power: true,
   };
   NuclearMissileSilo: IBuildingDefinition = {
      name: () => $t(L.NuclearMissileSilo),
      input: { AtomicBomb: 1, Rocket: 1 },
      output: { NuclearMissile: 1 },
      power: true,
   };
   Peacekeeper: IBuildingDefinition = {
      name: () => $t(L.Peacekeeper),
      input: { NuclearMissile: 4, Diplomacy: 1, Radio: 1 },
      output: { Peace: 1 },
      power: true,
   };
   // #endregion /////////////////////////////////////////////////////////////////////////////////////////////

   // #region Culture ////////////////////////////////////////////////////////////////////////////////////////
   WritersGuild: IBuildingDefinition = {
      name: () => $t(L.WritersGuild),
      input: { Paper: 2 },
      output: { Poem: 1 },
      construction: { Brick: 2 },
   };
   PoetrySchool: IBuildingDefinition = {
      name: () => $t(L.PoetrySchool),
      input: { Paper: 2, Alcohol: 1 },
      output: { Poem: 2 },
      construction: { Brick: 1, Lumber: 1 },
   };
   PaintersGuild: IBuildingDefinition = {
      name: () => $t(L.PaintersGuild),
      input: { Paper: 2 },
      output: { Painting: 1 },
      construction: { Lumber: 1, Brick: 1 },
   };
   MusiciansGuild: IBuildingDefinition = {
      name: () => $t(L.MusiciansGuild),
      input: { Alcohol: 2 },
      output: { Music: 1 },
      construction: { Lumber: 2, Brick: 1 },
   };
   ActorsGuild: IBuildingDefinition = {
      name: () => $t(L.ActorsGuild),
      input: { Music: 1, Poem: 1 },
      output: { Opera: 2 },
   };
   Shrine: IBuildingDefinition = {
      name: () => $t(L.Shrine),
      input: { Horse: 1, Alcohol: 1 },
      output: { Faith: 1 },
      construction: { Brick: 1, Lumber: 1, Alcohol: 1 },
   };
   Church: IBuildingDefinition = {
      name: () => $t(L.Church),
      input: { Music: 1, Poem: 1 },
      output: { Faith: 3 },
   };
   Mosque: IBuildingDefinition = {
      name: () => $t(L.Mosque),
      input: { Cheese: 1, Opera: 1 },
      output: { Faith: 4 },
   };
   Pagoda: IBuildingDefinition = {
      name: () => $t(L.Pagoda),
      input: { Painting: 1, Furniture: 1 },
      output: { Faith: 3 },
   };
   // Science is valued at 0.2
   Library: IBuildingDefinition = {
      name: () => $t(L.Library),
      input: { Paper: 4 },
      output: { Science: 140 },
      construction: { Brick: 1 },
   };
   School: IBuildingDefinition = {
      name: () => $t(L.School),
      input: { Faith: 2, Poem: 2 },
      output: { Science: 800 },
   };
   University: IBuildingDefinition = {
      name: () => $t(L.University),
      input: { Poem: 2, Faith: 2 },
      output: { Philosophy: 1, Science: 250 },
   };
   PublishingHouse: IBuildingDefinition = {
      name: () => $t(L.PublishingHouse),
      input: { Philosophy: 2, Book: 10 },
      output: { Newspaper: 1, Science: 1000 },
   };
   MagazinePublisher: IBuildingDefinition = {
      name: () => $t(L.MagazinePublisher),
      input: { Sports: 2, Book: 10 },
      output: { Magazine: 1, Science: 1000 },
   };
   ResearchLab: IBuildingDefinition = {
      name: () => $t(L.ResearchLab),
      input: { Culture: 3, Philosophy: 3 },
      output: { Science: 7500 },
   };
   ResearchFund: IBuildingDefinition = {
      name: () => $t(L.ResearchFund),
      input: { Banknote: 1, Bond: 1 },
      output: { Science: 25940 },
   };
   ComputerLab: IBuildingDefinition = {
      name: () => $t(L.ComputerLab),
      input: { Computer: 1 },
      output: { Science: 80625 },
      power: true,
   };
   Museum: IBuildingDefinition = {
      name: () => $t(L.Museum),
      input: { Music: 2, Painting: 2 },
      output: { Culture: 1 },
   };
   Courthouse: IBuildingDefinition = {
      name: () => $t(L.Courthouse),
      input: { Philosophy: 1, Faith: 1, Culture: 1 },
      output: { Law: 1 },
   };
   Stadium: IBuildingDefinition = {
      name: () => $t(L.Stadium),
      input: { Culture: 1, Opera: 1, Philosophy: 1 },
      output: { Sports: 1 },
   };
   Parliament: IBuildingDefinition = {
      name: () => $t(L.Parliament),
      input: { Culture: 2, Philosophy: 2, Law: 2 },
      output: { Politics: 1 },
   };
   MovieStudio: IBuildingDefinition = {
      name: () => $t(L.MovieStudio),
      input: { Sports: 5, Lens: 5, Garment: 5 },
      output: { Movie: 1 },
      power: true,
   };
   RadioStation: IBuildingDefinition = {
      name: () => $t(L.RadioStation),
      input: { Magazine: 5, Newspaper: 5, Culture: 5 },
      output: { Radio: 1 },
      power: true,
   };
   Embassy: IBuildingDefinition = {
      name: () => $t(L.Embassy),
      input: { Law: 5, Politics: 5, Philosophy: 5 },
      output: { Diplomacy: 1 },
   };
   TVStation: IBuildingDefinition = {
      name: () => $t(L.TVStation),
      input: { Radio: 2, Movie: 10 },
      output: { TV: 1 },
      power: true,
   };
   InternetServiceProvider: IBuildingDefinition = {
      name: () => $t(L.InternetServiceProvider),
      input: { Computer: 1, OpticalFiber: 5 },
      output: { Internet: 1 },
      power: true,
   };
   SoftwareCompany: IBuildingDefinition = {
      name: () => $t(L.SoftwareCompany),
      input: { Computer: 1, Philosophy: 10 },
      output: { Software: 1 },
      power: true,
   };
   SupercomputerLab: IBuildingDefinition = {
      name: () => $t(L.SupercomputerLab),
      input: { Software: 1, Computer: 5 },
      output: { Supercomputer: 1 },
      power: true,
   };
   CivGPT: IBuildingDefinition = {
      name: () => $t(L.CivGPT),
      input: { Internet: 1, Supercomputer: 2, Radio: 1 },
      output: { CivGPT: 1 },
      power: true,
   };
   AILab: IBuildingDefinition = {
      name: () => $t(L.AILab),
      input: { Internet: 2, Supercomputer: 4, Radio: 2 },
      output: { CivGPT: 2 },
      power: true,
   };
   CivTok: IBuildingDefinition = {
      name: () => $t(L.CivTok),
      input: { Internet: 1, Politics: 1 },
      output: { CivTok: 1 },
      power: true,
   };
   CivOasis: IBuildingDefinition = {
      name: () => $t(L.CivOasis),
      input: { CivTok: 1, Supercomputer: 1, Diplomacy: 2 },
      output: { CivOasis: 1 },
      power: true,
   };
   // #endregion /////////////////////////////////////////////////////////////////////////////////////////////

   // #region Food & Light Industry //////////////////////////////////////////////////////////////////////////
   CottonPlantation: IBuildingDefinition = {
      name: () => $t(L.CottonPlantation),
      input: {},
      output: { Cotton: 1 },
      construction: { Wood: 1 },
   };
   CottonMill: IBuildingDefinition = {
      name: () => $t(L.CottonMill),
      input: { Cotton: 2 },
      output: { Cloth: 1 },
      construction: { Brick: 1, Lumber: 1 },
   };
   GarmentWorkshop: IBuildingDefinition = {
      name: () => $t(L.GarmentWorkshop),
      input: { Cloth: 2 },
      output: { Garment: 1 },
   };
   FurnitureWorkshop: IBuildingDefinition = {
      name: () => $t(L.FurnitureWorkshop),
      input: { Lumber: 2, Copper: 1 },
      output: { Furniture: 1 },
   };
   PrintingHouse: IBuildingDefinition = {
      name: () => $t(L.PrintingHouse),
      input: { Paper: 5, Poem: 1 },
      output: { Book: 1 },
   };
   FlourMill: IBuildingDefinition = {
      name: () => $t(L.FlourMill),
      input: { Wheat: 2 },
      output: { Flour: 1 },
      construction: { Brick: 1 },
   };
   PoultryFarm: IBuildingDefinition = {
      name: () => $t(L.PoultryFarm),
      input: { Wheat: 2 },
      output: { Meat: 2 },
      construction: { Lumber: 1 },
   };
   DairyFarm: IBuildingDefinition = {
      name: () => $t(L.DairyFarm),
      input: { Wheat: 2 },
      output: { Milk: 2 },
      construction: { Brick: 1 },
   };
   Stable: IBuildingDefinition = {
      name: () => $t(L.Stable),
      input: { Wheat: 2 },
      output: { Horse: 1 },
      construction: { Lumber: 1 },
   };
   Bakery: IBuildingDefinition = {
      name: () => $t(L.Bakery),
      input: { Water: 1, Flour: 1 },
      output: { Bread: 1 },
      construction: { Brick: 1, Lumber: 1, Stone: 1 },
   };
   CheeseMaker: IBuildingDefinition = {
      name: () => $t(L.CheeseMaker),
      input: { Milk: 2 },
      output: { Cheese: 1 },
      construction: { Brick: 1, Lumber: 1 },
   };
   Brewery: IBuildingDefinition = {
      name: () => $t(L.Brewery),
      input: { Wheat: 1, Water: 1 },
      output: { Alcohol: 1 },
      construction: { Copper: 1 },
   };
   PaperMaker: IBuildingDefinition = {
      name: () => $t(L.PaperMaker),
      input: { Wood: 1, Water: 1 },
      output: { Paper: 1 },
      construction: { Wood: 1, Stone: 1 },
   };
   Pizzeria: IBuildingDefinition = {
      name: () => $t(L.Pizzeria),
      input: { Cheese: 1, Meat: 1, Flour: 2, Water: 2 },
      output: { Pizza: 1 },
   };
   PlasticsFactory: IBuildingDefinition = {
      name: () => $t(L.PlasticsFactory),
      input: { Oil: 2 },
      output: { Plastics: 1 },
   };
   GasPlasticsPlant: IBuildingDefinition = {
      name: () => $t(L.GasPlasticsPlant),
      input: { NaturalGas: 2 },
      output: { Plastics: 1 },
   };
   // #endregion /////////////////////////////////////////////////////////////////////////////////////////////

   // #region Heavy Industry /////////////////////////////////////////////////////////////////////////////////
   LumberMill: IBuildingDefinition = {
      name: () => $t(L.LumberMill),
      input: { Wood: 2 },
      output: { Lumber: 1 },
      construction: { Stone: 2 },
   };
   Glassworks: IBuildingDefinition = {
      name: () => $t(L.Glassworks),
      input: { Sand: 2 },
      output: { Glass: 1 },
      construction: { Brick: 1, Wood: 2 },
   };
   LensWorkshop: IBuildingDefinition = {
      name: () => $t(L.LensWorkshop),
      input: { Glass: 2 },
      output: { Lens: 1 },
   };
   Blacksmith: IBuildingDefinition = {
      name: () => $t(L.Blacksmith),
      input: { Copper: 1, Wood: 1 },
      output: { Tool: 1 },
      construction: { Brick: 1 },
   };
   IronForge: IBuildingDefinition = {
      name: () => $t(L.IronForge),
      input: { Iron: 1 },
      output: { Tool: 1 },
      construction: { Brick: 1 },
   };
   Brickworks: IBuildingDefinition = {
      name: () => $t(L.Brickworks),
      input: { Stone: 2 },
      output: { Brick: 1 },
      construction: { Wood: 2 },
   };
   Marbleworks: IBuildingDefinition = {
      name: () => $t(L.Marbleworks),
      input: { Stone: 2, Tool: 1 },
      output: { Marble: 1 },
   };
   ConcretePlant: IBuildingDefinition = {
      name: () => $t(L.ConcretePlant),
      input: { Brick: 5, Sand: 5, Tool: 5 },
      output: { Concrete: 1 },
   };
   RebarPlant: IBuildingDefinition = {
      name: () => $t(L.RebarPlant),
      input: { Steel: 5 },
      output: { Rebar: 1 },
   };
   ReinforcedConcretePlant: IBuildingDefinition = {
      name: () => $t(L.ReinforcedConcretePlant),
      input: { Rebar: 5, Concrete: 5 },
      output: { ReinforcedConcrete: 1 },
   };
   SteelMill: IBuildingDefinition = {
      name: () => $t(L.SteelMill),
      input: { Iron: 1, Coal: 1 },
      output: { Steel: 1 },
      construction: { Brick: 1, Coal: 1 },
   };
   SiliconSmelter: IBuildingDefinition = {
      name: () => $t(L.SiliconSmelter),
      input: { Sand: 5 },
      output: { Silicon: 1 },
      construction: { Brick: 1, Coal: 1 },
      power: true,
   };
   CableFactory: IBuildingDefinition = {
      name: () => $t(L.CableFactory),
      input: { Copper: 5 },
      output: { Cable: 1 },
   };
   Steamworks: IBuildingDefinition = {
      name: () => $t(L.Steamworks),
      input: { Iron: 1, Coal: 1, Tool: 1 },
      output: { Engine: 1 },
   };
   LocomotiveFactory: IBuildingDefinition = {
      name: () => $t(L.LocomotiveFactory),
      input: { Engine: 1, Steel: 10 },
      output: { Train: 1 },
   };
   MaglevFactory: IBuildingDefinition = {
      name: () => $t(L.MaglevFactory),
      input: { Train: 15, Airplane: 15, Car: 15 },
      output: { Maglev: 1 },
      power: true,
   };
   CarFactory: IBuildingDefinition = {
      name: () => $t(L.CarFactory),
      input: { Engine: 1, Steel: 1, Furniture: 1, Cable: 1, Plastics: 1, Petrol: 5 },
      output: { Car: 1 },
      power: true,
   };
   RobocarFactory: IBuildingDefinition = {
      name: () => $t(L.RobocarFactory),
      input: { Car: 5, Supercomputer: 2, Satellite: 1 },
      output: { Robocar: 1 },
      power: true,
   };
   SpaceCenter: IBuildingDefinition = {
      name: () => $t(L.SpaceCenter),
      input: { Maglev: 1, Radio: 1, Supercomputer: 1 },
      output: { PlanetaryRover: 2 },
      power: true,
   };
   OilRefinery: IBuildingDefinition = {
      name: () => $t(L.OilRefinery),
      input: { Oil: 2 },
      output: { Petrol: 1 },
      construction: { Steel: 1 },
   };
   SatelliteFactory: IBuildingDefinition = {
      name: () => $t(L.SatelliteFactory),
      input: { Rocket: 2 },
      output: { Satellite: 1 },
      power: true,
   };
   AirplaneFactory: IBuildingDefinition = {
      name: () => $t(L.AirplaneFactory),
      input: { Biplane: 2 },
      output: { Airplane: 1 },
      power: true,
   };
   SpacecraftFactory: IBuildingDefinition = {
      name: () => $t(L.SpacecraftFactory),
      input: { Rocket: 2, Satellite: 2, Airplane: 2 },
      output: { Spacecraft: 1 },
      power: true,
   };
   Cosmodrome: IBuildingDefinition = {
      name: () => $t(L.Cosmodrome),
      input: { Rocket: 4, Satellite: 4, Airplane: 4 },
      output: { Spacecraft: 2 },
      power: true,
   };
   SemiconductorFab: IBuildingDefinition = {
      name: () => $t(L.SemiconductorFab),
      input: { Silicon: 10, Copper: 10 },
      output: { Semiconductor: 1 },
      power: true,
   };
   ComputerFactory: IBuildingDefinition = {
      name: () => $t(L.ComputerFactory),
      input: { Semiconductor: 5, Plastics: 5, Aluminum: 5 },
      output: { Computer: 1 },
      power: true,
   };
   OpticalFiberPlant: IBuildingDefinition = {
      name: () => $t(L.OpticalFiberPlant),
      input: { Cable: 10, Glass: 10, Plastics: 10 },
      output: { OpticalFiber: 1 },
      power: true,
   };
   // #endregion /////////////////////////////////////////////////////////////////////////////////////////////

   // #region Financial & Trade //////////////////////////////////////////////////////////////////////////////
   CoinMint: IBuildingDefinition = {
      name: () => $t(L.CoinMint),
      input: { Gold: 3 },
      output: { Coin: 1 },
      construction: { Gold: 2, Lumber: 1, Copper: 1 },
   };
   Bank: IBuildingDefinition = {
      name: () => $t(L.Bank),
      input: { Coin: 3 },
      output: { Banknote: 1 },
   };
   BondMarket: IBuildingDefinition = {
      name: () => $t(L.BondMarket),
      input: { Banknote: 3 },
      output: { Bond: 1 },
   };
   StockExchange: IBuildingDefinition = {
      name: () => $t(L.StockExchange),
      input: { Bond: 3 },
      output: { Stock: 1 },
   };
   ForexMarket: IBuildingDefinition = {
      name: () => $t(L.ForexMarket),
      input: { Banknote: 2, Bond: 2 },
      output: { Forex: 1 },
   };
   MutualFund: IBuildingDefinition = {
      name: () => $t(L.MutualFund),
      input: { Forex: 1, Stock: 1 },
      output: { MutualFund: 1 },
   };
   HedgeFund: IBuildingDefinition = {
      name: () => $t(L.HedgeFund),
      input: { MutualFund: 2 },
      output: { HedgeFund: 1 },
   };
   BitcoinMiner: IBuildingDefinition = {
      name: () => $t(L.BitcoinMiner),
      input: { HedgeFund: 2, CivTok: 1 },
      output: { Bitcoin: 1 },
      power: true,
   };
   // CryptoFund: IBuildingDefinition = {
   //    name: () => t(L.CryptoFund),
   //    input: { HedgeFund: 4, CivTok: 2 },
   //    output: { Bitcoin: 2 },
   //    power: true,
   // };
   Caravansary: IBuildingDefinition = {
      name: () => $t(L.Caravansary),
      desc: () => $t(L.CaravansaryDesc),
      input: {},
      output: {},
      construction: { Brick: 1, Horse: 1, Tool: 1 },
   };
   Market: IBuildingDefinition = {
      name: () => $t(L.Market),
      input: {},
      output: {},
      desc: () => $t(L.MarketDesc),
      construction: { Brick: 2, Copper: 2, Lumber: 2 },
   };
   Warehouse: IBuildingDefinition = {
      name: () => $t(L.Warehouse),
      input: {},
      output: {},
      desc: () => $t(L.WarehouseDesc),
      construction: { Lumber: 1, Brick: 1, Horse: 1 },
   };
   CloneFactory: IBuildingDefinition = {
      name: () => $t(L.CloneFactory),
      input: {},
      output: {},
      desc: () => $t(L.CloneFactoryDesc),
      construction: { Software: 5, Tank: 5 },
      power: true,
   };
   CloneLab: IBuildingDefinition = {
      name: () => $t(L.CloneLab),
      input: {},
      output: {},
      desc: () => $t(L.CloneLabDesc),
      construction: { Rocket: 5, Computer: 5 },
      power: true,
   };
   // #endregion /////////////////////////////////////////////////////////////////////////////////////////////

   // #region Functional Wonders /////////////////////////////////////////////////////////////////////////////
   Headquarter: IBuildingDefinition = {
      name: () => $t(L.Headquarter),
      input: {},
      output: { Worker: 10 },
      vision: 3,
      max: 0,
      special: BuildingSpecial.HQ,
   };
   Statistics: IBuildingDefinition = {
      name: () => $t(L.StatisticsOffice),
      desc: () => $t(L.StatisticsOfficeDesc),
      input: {},
      output: {},
      construction: { Stone: 10, Wood: 10 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
   };
   Petra: IBuildingDefinition = {
      name: () => $t(L.Petra),
      desc: () => $t(L.PetraDescV3),
      input: {},
      output: {},
      max: 1,
      construction: { Gold: 500 },
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Petra",
   };
   // #endregion

   // #region Natural Wonders ////////////////////////////////////////////////////////////////////////////////
   Alps: IBuildingDefinition = {
      name: () => $t(L.Alps),
      desc: () => $t(L.AlpsDescV2),
      input: {},
      output: {},
      construction: {},
      max: 0,
      wikipedia: "Alps",
      special: BuildingSpecial.NaturalWonder,
   };
   GrottaAzzurra: IBuildingDefinition = {
      name: () => $t(L.GrottaAzzurra),
      desc: () => $t(L.GrottaAzzurraDescV2),
      input: {},
      output: {},
      construction: {},
      max: 0,
      wikipedia: "Blue_Grotto_(Capri)",
      special: BuildingSpecial.NaturalWonder,
   };
   Aphrodite: IBuildingDefinition = {
      name: () => $t(L.Aphrodite),
      desc: () => $t(L.AphroditeDescV2),
      input: {},
      output: {},
      construction: {},
      max: 0,
      wikipedia: "Aphrodite",
      special: BuildingSpecial.NaturalWonder,
   };
   Poseidon: IBuildingDefinition = {
      name: () => $t(L.Poseidon),
      desc: () => $t(L.PoseidonDescV2),
      input: {},
      output: {},
      construction: {},
      max: 0,
      wikipedia: "Poseidon",
      special: BuildingSpecial.NaturalWonder,
   };
   NileRiver: IBuildingDefinition = {
      name: () => $t(L.NileRiver),
      desc: () => $t(L.NileRiverDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      wikipedia: "Nile",
      special: BuildingSpecial.NaturalWonder,
   };
   MountSinai: IBuildingDefinition = {
      name: () => $t(L.MountSinai),
      desc: () => $t(L.MountSinaiDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      wikipedia: "Mount_Sinai",
      special: BuildingSpecial.NaturalWonder,
   };
   // #endregion /////////////////////////////////////////////////////////////////////////////////////////////

   // #region World Wonders //////////////////////////////////////////////////////////////////////////////////
   Stonehenge: IBuildingDefinition = {
      name: () => $t(L.Stonehenge),
      desc: () => $t(L.StonehengeDesc),
      input: {},
      output: {},
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Stonehenge",
      construction: { Stone: 300 },
   };
   HatshepsutTemple: IBuildingDefinition = {
      name: () => $t(L.HatshepsutTemple),
      desc: () => $t(L.HatshepsutTempleDesc),
      input: {},
      output: {},
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Mortuary_Temple_of_Hatshepsut",
      construction: { Stone: 100, Wood: 100, Copper: 100 },
   };
   LighthouseOfAlexandria: IBuildingDefinition = {
      name: () => $t(L.LighthouseOfAlexandria),
      desc: () => $t(L.LighthouseOfAlexandriaDesc),
      input: {},
      output: {},
      max: 1,
      construction: { Iron: 100, Marble: 100, Tool: 100 },
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Lighthouse_of_Alexandria",
   };
   PyramidOfGiza: IBuildingDefinition = {
      name: () => $t(L.PyramidOfGiza),
      desc: () => $t(L.PyramidOfGizaDesc),
      input: {},
      output: {},
      construction: { Stone: 300 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Great_Pyramid_of_Giza",
   };
   ColossusOfRhodes: IBuildingDefinition = {
      name: () => $t(L.ColossusOfRhodes),
      desc: () => $t(L.ColossusOfRhodesDesc),
      input: {},
      output: {},
      construction: { Stone: 300 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Colossus_of_Rhodes",
   };
   GreatMosqueOfSamarra: IBuildingDefinition = {
      name: () => $t(L.GreatMosqueOfSamarra),
      desc: () => $t(L.GreatMosqueOfSamarraDescV2),
      input: {},
      output: {},
      construction: { Sand: 100, Brick: 100, Cotton: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Great_Mosque_of_Samarra",
   };
   HangingGarden: IBuildingDefinition = {
      name: () => $t(L.HangingGarden),
      desc: () => $t(L.HangingGardenDesc),
      input: {},
      output: {},
      construction: { Stone: 100, Water: 100, Copper: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Hanging_Gardens_of_Babylon",
   };
   TempleOfHeaven: IBuildingDefinition = {
      name: () => $t(L.TempleOfHeaven),
      desc: () => $t(L.TempleOfHeavenDesc),
      input: {},
      output: {},
      max: 1,
      special: BuildingSpecial.WorldWonder,
      construction: { Iron: 100, Bread: 100, Cheese: 100 },
      wikipedia: "Temple_of_Heaven",
   };
   Parthenon: IBuildingDefinition = {
      name: () => $t(L.Parthenon),
      desc: () => $t(L.ParthenonDescV3),
      input: {},
      output: {},
      max: 1,
      special: BuildingSpecial.WorldWonder,
      construction: { Marble: 100, Painting: 100, Music: 100 },
      wikipedia: "Parthenon",
   };
   TempleOfArtemis: IBuildingDefinition = {
      name: () => $t(L.TempleOfArtemis),
      desc: () => $t(L.TempleOfArtemisDesc),
      input: {},
      output: {},
      max: 1,
      special: BuildingSpecial.WorldWonder,
      construction: { Armor: 100, Sword: 100, Marble: 100 },
      wikipedia: "Temple_of_Artemis",
   };
   LuxorTemple: IBuildingDefinition = {
      name: () => $t(L.LuxorTemple),
      desc: () => $t(L.LuxorTempleDescV2),
      input: {},
      output: {},
      max: 1,
      special: BuildingSpecial.WorldWonder,
      construction: { Tool: 100, Cloth: 100, Furniture: 100 },
      wikipedia: "Luxor_Temple",
   };
   ChichenItza: IBuildingDefinition = {
      name: () => $t(L.ChichenItza),
      desc: () => $t(L.ChichenItzaDesc),
      input: {},
      output: {},
      max: 1,
      special: BuildingSpecial.WorldWonder,
      construction: { Stone: 100, Armor: 100, SiegeRam: 100 },
      wikipedia: "Chichen_Itza",
   };
   MausoleumAtHalicarnassus: IBuildingDefinition = {
      name: () => $t(L.MausoleumAtHalicarnassus),
      desc: () => $t(L.MausoleumAtHalicarnassusDescV2),
      input: {},
      output: {},
      max: 1,
      construction: { Marble: 100, Lumber: 100, Tool: 100 },
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Mausoleum_at_Halicarnassus",
   };
   HagiaSophia: IBuildingDefinition = {
      name: () => $t(L.HagiaSophia),
      desc: () => $t(L.HagiaSophiaDescV2),
      input: {},
      construction: { Faith: 150, Marble: 150, Knight: 150 },
      output: {},
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Hagia_Sophia",
   };
   AngkorWat: IBuildingDefinition = {
      name: () => $t(L.AngkorWat),
      desc: () => $t(L.AngkorWatDesc),
      input: {},
      output: {},
      construction: { Faith: 100, Tool: 100, Marble: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Angkor_Wat",
   };
   TerracottaArmy: IBuildingDefinition = {
      name: () => $t(L.TerracottaArmy),
      desc: () => $t(L.TerracottaArmyDesc),
      input: {},
      output: {},
      max: 1,
      construction: { Chariot: 100, Iron: 100, Stone: 100 },
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Terracotta_Army",
   };
   Persepolis: IBuildingDefinition = {
      name: () => $t(L.Persepolis),
      desc: () => $t(L.PersepolisDesc),
      input: {},
      output: {},
      max: 1,
      construction: { Stone: 100, Wood: 100, Copper: 100 },
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Persepolis",
   };
   OxfordUniversity: IBuildingDefinition = {
      name: () => $t(L.OxfordUniversity),
      desc: () => $t(L.OxfordUniversityDescV3),
      input: {},
      output: {},
      max: 1,
      construction: { Faith: 100, Philosophy: 100, Poem: 100 },
      special: BuildingSpecial.WorldWonder,
      wikipedia: "University_of_Oxford",
   };
   SaintBasilsCathedral: IBuildingDefinition = {
      name: () => $t(L.SaintBasilsCathedral),
      desc: () => $t(L.SaintBasilsCathedralDescV2),
      input: {},
      output: {},
      max: 1,
      construction: { Furniture: 100, Gunpowder: 100, Lens: 100 },
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Saint_Basil%27s_Cathedral",
   };
   ForbiddenCity: IBuildingDefinition = {
      name: () => $t(L.ForbiddenCity),
      desc: () => $t(L.ForbiddenCityDesc),
      input: {},
      output: {},
      max: 1,
      construction: { Banknote: 100, Marble: 100, Book: 100 },
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Forbidden_City",
   };
   HimejiCastle: IBuildingDefinition = {
      name: () => $t(L.HimejiCastle),
      desc: () => $t(L.HimejiCastleDesc),
      input: {},
      output: {},
      max: 1,
      construction: { Caravel: 100, Galleon: 100, Frigate: 100 },
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Himeji_Castle",
   };
   TajMahal: IBuildingDefinition = {
      name: () => $t(L.TajMahal),
      desc: () => $t(L.TajMahalDescV2),
      input: {},
      output: {},
      construction: { Faith: 100, Marble: 100, Garment: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Taj_Mahal",
   };
   Colosseum: IBuildingDefinition = {
      name: () => $t(L.Colosseum),
      desc: () => $t(L.ColosseumDescV3),
      input: { Chariot: 10 },
      output: {},
      construction: { Brick: 100, Chariot: 100, Alcohol: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Colosseum",
   };
   MogaoCaves: IBuildingDefinition = {
      name: () => $t(L.MogaoCaves),
      desc: () => $t(L.MogaoCavesDescV3),
      input: {},
      output: {},
      construction: { Faith: 100, Marble: 100, Painting: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Mogao_Caves",
   };
   StatueOfZeus: IBuildingDefinition = {
      name: () => $t(L.StatueOfZeus),
      desc: () => $t(L.StatueOfZeusDescV2),
      input: {},
      output: {},
      construction: { Marble: 100, Brick: 100, Music: 100 },
      max: 1,
      wikipedia: "Statue_of_Zeus_at_Olympia",
      special: BuildingSpecial.WorldWonder,
   };
   CircusMaximus: IBuildingDefinition = {
      name: () => $t(L.CircusMaximus),
      desc: () => $t(L.CircusMaximusDescV3),
      input: {},
      output: {},
      construction: { Music: 100, Poem: 100, Painting: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Circus_Maximus",
   };
   EiffelTower: IBuildingDefinition = {
      name: () => $t(L.EiffelTower),
      desc: () => $t(L.EiffelTowerDesc),
      input: {},
      output: {},
      construction: { Steel: 300 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Eiffel_Tower",
   };
   Rijksmuseum: IBuildingDefinition = {
      name: () => $t(L.Rijksmuseum),
      desc: () => $t(L.RijksmuseumDesc),
      input: {},
      output: {},
      construction: { Newspaper: 100, Culture: 100, Concrete: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Rijksmuseum",
   };
   SummerPalace: IBuildingDefinition = {
      name: () => $t(L.SummerPalace),
      desc: () => $t(L.SummerPalaceDesc),
      input: {},
      output: {},
      construction: { Gunpowder: 100, Rifle: 100, GatlingGun: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Summer_Palace",
   };
   StatueOfLiberty: IBuildingDefinition = {
      name: () => $t(L.StatueOfLiberty),
      desc: () => $t(L.StatueOfLibertyDesc),
      input: {},
      output: {},
      construction: { Philosophy: 100, Politics: 100, Law: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Statue_of_Liberty",
   };
   Neuschwanstein: IBuildingDefinition = {
      name: () => $t(L.Neuschwanstein),
      desc: () => $t(L.NeuschwansteinDesc),
      input: {},
      output: {},
      construction: { Rifle: 100, Bond: 100, Cannon: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Neuschwanstein_Castle",
   };
   BrandenburgGate: IBuildingDefinition = {
      name: () => $t(L.BrandenburgGate),
      desc: () => $t(L.BrandenburgGateDesc),
      input: {},
      output: {},
      construction: { Train: 100, Politics: 100, ReinforcedConcrete: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Brandenburg_Gate",
   };
   GrandBazaar: IBuildingDefinition = {
      name: () => $t(L.GrandBazaar),
      desc: () => $t(L.GrandBazaarDesc),
      input: {},
      output: {},
      max: 1,
      construction: { Coin: 100, Garment: 100, Furniture: 100 },
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Grand_Bazaar,_Istanbul",
   };
   AbuSimbel: IBuildingDefinition = {
      name: () => $t(L.AbuSimbel),
      desc: () => $t(L.AbuSimbelDescV2),
      input: {},
      output: {},
      max: 1,
      construction: { Stone: 100, Brick: 100, Lumber: 100 },
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Abu_Simbel",
   };
   GreatSphinx: IBuildingDefinition = {
      name: () => $t(L.GreatSphinx),
      desc: () => $t(L.GreatSphinxDescV3),
      input: {},
      output: {},
      max: 1,
      construction: { Stone: 100, Brick: 100, Lumber: 100 },
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Great_Sphinx_of_Giza",
   };
   Hollywood: IBuildingDefinition = {
      name: () => $t(L.Hollywood),
      desc: () => $t(L.HollywoodDesc),
      input: {},
      output: {},
      max: 1,
      construction: { Magazine: 100, Movie: 100, Newspaper: 100 },
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Hollywood,_Los_Angeles",
   };
   GoldenGateBridge: IBuildingDefinition = {
      name: () => $t(L.GoldenGateBridge),
      desc: () => $t(L.GoldenGateBridgeDesc),
      input: {},
      output: {},
      construction: { ReinforcedConcrete: 100, Movie: 100, Radio: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Golden_Gate_Bridge",
   };
   CristoRedentor: IBuildingDefinition = {
      name: () => $t(L.CristoRedentor),
      desc: () => $t(L.CristoRedentorDesc),
      input: {},
      output: {},
      construction: { ReinforcedConcrete: 100, Sports: 100, Politics: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Christ_the_Redeemer_(statue)",
   };
   UnitedNations: IBuildingDefinition = {
      name: () => $t(L.UnitedNations),
      desc: () => $t(L.UnitedNationsDescV2),
      input: {},
      output: {},
      construction: { Politics: 100, Tank: 100, Diplomacy: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "United_Nations",
   };
   ManhattanProject: IBuildingDefinition = {
      name: () => $t(L.ManhattanProject),
      desc: () => $t(L.ManhattanProjectDesc),
      input: {},
      output: {},
      construction: { NuclearFuelRod: 500 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Manhattan_Project",
   };
   SagradaFamilia: IBuildingDefinition = {
      name: () => $t(L.SagradaFamilia),
      desc: () => $t(L.SagradaFamiliaDesc),
      input: {},
      output: {},
      construction: { Tank: 100, Biplane: 100, Train: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Sagrada_Família",
   };
   GreatWall: IBuildingDefinition = {
      name: () => $t(L.GreatWall),
      desc: () => $t(L.GreatWallDescV2),
      input: {},
      output: {},
      construction: { Brick: 100, Tool: 100, Horse: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Great_Wall_of_China",
   };
   YellowCraneTower: IBuildingDefinition = {
      name: () => $t(L.YellowCraneTower),
      desc: () => $t(L.YellowCraneTowerDescV2),
      input: {},
      output: {},
      construction: { Furniture: 100, Sword: 100, Coin: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Yellow_Crane_Tower",
   };
   PorcelainTower: IBuildingDefinition = {
      name: () => $t(L.PorcelainTower),
      desc: () => $t(L.PorcelainTowerDescV2),
      input: {},
      output: {},
      construction: { Banknote: 100, Garment: 100, Knight: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Porcelain_Tower_of_Nanjing",
   };
   MountTai: IBuildingDefinition = {
      name: () => $t(L.MountTai),
      desc: () => $t(L.MountTaiDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Mount_Tai",
   };
   YangtzeRiver: IBuildingDefinition = {
      name: () => $t(L.YangtzeRiver),
      desc: () => $t(L.YangtzeRiverDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Yangtze",
   };
   CNTower: IBuildingDefinition = {
      name: () => $t(L.CNTower),
      desc: () => $t(L.CNTowerDesc),
      input: {},
      output: {},
      construction: { Movie: 100, Radio: 100, Diplomacy: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "CN_Tower",
   };
   // GatewayArch: IBuildingDefinition = {
   //    name: () => t(L.GatewayArch),
   //    desc: () => t(L.GatewayArchDesc),
   //    input: {},
   //    output: {},
   //    construction: { Forex: 300 },
   //    max: 1,
   //    special: BuildingSpecial.WorldWonder,
   //    wikipedia: "Gateway_Arch",
   // };
   SpaceNeedle: IBuildingDefinition = {
      name: () => $t(L.SpaceNeedle),
      desc: () => $t(L.SpaceNeedleDesc),
      input: {},
      output: {},
      construction: { Battleship: 150, Rocket: 150, Car: 150 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Space_Needle",
   };
   ApolloProgram: IBuildingDefinition = {
      name: () => $t(L.ApolloProgram),
      desc: () => $t(L.ApolloProgramDesc),
      input: {},
      output: {},
      construction: { FighterJet: 100, Satellite: 100, Spacecraft: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Apollo_program",
   };
   Atomium: IBuildingDefinition = {
      name: () => $t(L.Atomium),
      desc: () => $t(L.AtomiumDescV2),
      input: {},
      output: {},
      construction: { NuclearFuelRod: 100, AtomicBomb: 100, Artillery: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Atomium",
   };
   ChoghaZanbil: IBuildingDefinition = {
      name: () => $t(L.ChoghaZanbil),
      desc: () => $t(L.ChoghaZanbilDescV2),
      input: {},
      output: {},
      construction: { Water: 100, Wood: 100, Stone: 100, Wheat: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Chogha_Zanbil",
   };
   Broadway: IBuildingDefinition = {
      name: () => $t(L.Broadway),
      desc: () => $t(L.BroadwayDesc),
      input: {},
      output: {},
      construction: { Opera: 100, Culture: 100, Bond: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Broadway_theatre",
   };
   TheMet: IBuildingDefinition = {
      name: () => $t(L.ThePentagon),
      desc: () => $t(L.ThePentagonDesc),
      input: {},
      output: {},
      construction: { Book: 100, Law: 100, Rifle: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "The_Pentagon",
   };
   WallStreet: IBuildingDefinition = {
      name: () => $t(L.WallStreet),
      desc: () => $t(L.WallStreetDesc),
      input: {},
      output: {},
      construction: { Bond: 100, Law: 100, Banknote: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Wall_Street",
   };

   Shenandoah: IBuildingDefinition = {
      name: () => $t(L.GrandCanyon),
      desc: () => $t(L.GrandCanyonDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      wikipedia: "Grand_Canyon",
      special: BuildingSpecial.NaturalWonder,
   };

   NiagaraFalls: IBuildingDefinition = {
      name: () => $t(L.NiagaraFalls),
      desc: () => $t(L.NiagaraFallsDescV2),
      input: {},
      output: {},
      construction: {},
      max: 0,
      wikipedia: "Niagara_Falls",
      special: BuildingSpecial.NaturalWonder,
   };

   StPetersBasilica: IBuildingDefinition = {
      name: () => $t(L.StPetersBasilica),
      desc: () => $t(L.StPetersBasilicaDescV2),
      input: {},
      output: {},
      max: 1,
      construction: { Faith: 300 },
      special: BuildingSpecial.WorldWonder,
      wikipedia: "St._Peter%27s_Basilica",
   };

   ProphetsMosque: IBuildingDefinition = {
      name: () => $t(L.ProphetsMosque),
      desc: () => $t(L.ProphetsMosqueDesc),
      input: {},
      output: {},
      max: 1,
      construction: { Faith: 300 },
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Prophet%27s_Mosque",
   };

   GreatDagonPagoda: IBuildingDefinition = {
      name: () => $t(L.GreatDagonPagoda),
      desc: () => $t(L.GreatDagonPagodaDescV2),
      input: {},
      output: {},
      construction: { Faith: 300 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Shwedagon_Pagoda",
   };

   Pantheon: IBuildingDefinition = {
      name: () => $t(L.Pantheon),
      desc: () => $t(L.PantheonDescV2),
      input: {},
      output: {},
      construction: { Faith: 300 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Pantheon,_Rome",
   };

   WallOfBabylon: IBuildingDefinition = {
      name: () => $t(L.WallOfBabylon),
      desc: () => $t(L.WallOfBabylonDesc),
      input: {},
      output: {},
      construction: { Brick: 100, Lumber: 100, Sand: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Ishtar_Gate",
   };

   TowerOfBabel: IBuildingDefinition = {
      name: () => $t(L.TowerOfBabel),
      desc: () => $t(L.TowerOfBabelDesc),
      input: {},
      output: {},
      construction: { Brick: 100, Lumber: 100, Sand: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Tower_of_Babel",
   };

   ZigguratOfUr: IBuildingDefinition = {
      name: () => $t(L.ZigguratOfUr),
      desc: () => $t(L.ZigguratOfUrDescV2),
      input: {},
      output: {},
      construction: { Brick: 100, Lumber: 100, Sand: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Ziggurat_of_Ur",
   };

   EuphratesRiver: IBuildingDefinition = {
      name: () => $t(L.EuphratesRiver),
      desc: () => $t(L.EuphratesRiverDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Euphrates",
   };

   ZagrosMountains: IBuildingDefinition = {
      name: () => $t(L.ZagrosMountains),
      desc: () => $t(L.ZagrosMountainsDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Zagros_Mountains",
   };

   InternationalSpaceStation: IBuildingDefinition = {
      name: () => $t(L.InternationalSpaceStation),
      desc: () => $t(L.InternationalSpaceStationDesc),
      input: {},
      output: {},
      construction: { Spacecraft: 100, AircraftCarrier: 100, NuclearSubmarine: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "International_Space_Station",
   };

   TiangongSpaceStation: IBuildingDefinition = {
      ...this.InternationalSpaceStation,
      name: () => $t(L.TiangongSpaceStation),
      wikipedia: "Tiangong_space_station",
   };

   MarinaBaySands: IBuildingDefinition = {
      name: () => $t(L.MarinaBaySands),
      desc: () => $t(L.MarinaBaySandsDesc),
      input: {},
      output: {},
      construction: { TV: 100, CivTok: 100, MutualFund: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Marina_Bay_Sands",
   };

   PalmJumeirah: IBuildingDefinition = {
      name: () => $t(L.PalmJumeirah),
      desc: () => $t(L.PalmJumeirahDesc),
      input: {},
      output: {},
      construction: { HedgeFund: 100, Bitcoin: 100, Supercomputer: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Palm_Jumeirah",
   };

   AldersonDisk: IBuildingDefinition = {
      name: () => $t(L.AldersonDisk),
      desc: () => $t(L.AldersonDiskDesc),
      input: {},
      output: {},
      construction: { CivOasis: 100, Robocar: 100, Bitcoin: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Alderson_disk",
   };

   ONeillCylinder: IBuildingDefinition = {
      ...this.AldersonDisk,
      name: () => $t(L.ONeillCylinder),
      wikipedia: "O%27Neill_cylinder",
   };

   DysonSphere: IBuildingDefinition = {
      name: () => $t(L.DysonSphere),
      desc: () => $t(L.DysonSphereDesc),
      input: {},
      output: {},
      construction: { CivGPT: 100, Peace: 100, PlanetaryRover: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Dyson_sphere",
   };

   StellarEngine: IBuildingDefinition = {
      ...this.DysonSphere,
      name: () => $t(L.StellarEngine),
      wikipedia: "Stellar_engine",
   };

   MatrioshkaBrain: IBuildingDefinition = {
      name: () => $t(L.MatrioshkaBrain),
      desc: () => $t(L.MatrioshkaBrainDescV3),
      input: {},
      output: {},
      construction: { CivOasis: 100, Peace: 100, CivGPT: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Matrioshka_brain",
   };

   Superintelligence: IBuildingDefinition = {
      name: () => $t(L.Superintelligence),
      desc: () => $t(L.SuperintelligenceDescV4, { cost: formatNumber(SUPERINTEL_BASE_SCIENCE_COST) }),
      input: {},
      output: {},
      construction: { Robocar: 100, PlanetaryRover: 100, CivGPT: 100, CivOasis: 100, Bitcoin: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Superintelligence",
   };

   LargeHadronCollider: IBuildingDefinition = {
      name: () => $t(L.LargeHadronCollider),
      desc: () => $t(L.LargeHadronColliderDescV3),
      input: {},
      output: {},
      construction: { Supercomputer: 100, CivTok: 100, HedgeFund: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Large_Hadron_Collider",
   };

   FutureCircularCollider: IBuildingDefinition = {
      ...this.LargeHadronCollider,
      name: () => $t(L.FutureCircularCollider),
      wikipedia: "Future_Circular_Collider",
   };

   BigBen: IBuildingDefinition = {
      name: () => $t(L.BigBen),
      desc: () => $t(L.BigBenDesc),
      input: {},
      output: {},
      max: 1,
      special: BuildingSpecial.WorldWonder,
      construction: { Politics: 300 },
      wikipedia: "Big_Ben",
   };

   ItsukushimaShrine: IBuildingDefinition = {
      name: () => $t(L.ItsukushimaShrine),
      desc: () => $t(L.ItsukushimaShrineDescV2),
      input: {},
      output: {},
      construction: { Furniture: 100, Opera: 100, SiegeRam: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Itsukushima_Shrine",
   };

   GoldenPavilion: IBuildingDefinition = {
      name: () => $t(L.GoldenPavilion),
      desc: () => $t(L.GoldenPavilionDesc),
      input: {},
      output: {},
      construction: { Faith: 100, Coin: 100, Sword: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Kinkaku-ji",
   };

   OsakaCastle: IBuildingDefinition = {
      name: () => $t(L.OsakaCastle),
      desc: () => $t(L.OsakaCastleDesc),
      input: {},
      output: {},
      construction: { Train: 100, GatlingGun: 100, Politics: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Osaka_Castle",
   };

   Kanagawa: IBuildingDefinition = {
      name: () => $t(L.Kanagawa),
      desc: () => $t(L.KanagawaDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "The_Great_Wave_off_Kanagawa",
   };

   MountFuji: IBuildingDefinition = {
      name: () => $t(L.MountFuji),
      desc: () => $t(L.MountFujiDescV2),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Mount_Fuji",
   };

   CologneCathedral: IBuildingDefinition = {
      name: () => $t(L.CologneCathedral),
      desc: () => $t(L.CologneCathedralDesc),
      input: {},
      output: {},
      construction: { Faith: 100, Knight: 100, Caravel: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Cologne_Cathedral",
   };

   Elbphilharmonie: IBuildingDefinition = {
      name: () => $t(L.Elbphilharmonie),
      desc: () => $t(L.ElbphilharmonieDesc),
      input: {},
      output: {},
      construction: { Radio: 100, Diplomacy: 100, Rocket: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Elbphilharmonie",
   };

   Zugspitze: IBuildingDefinition = {
      name: () => $t(L.Zugspitze),
      desc: () => $t(L.ZugspitzeDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Zugspitze",
   };

   RhineGorge: IBuildingDefinition = {
      name: () => $t(L.RhineGorge),
      desc: () => $t(L.RhineGorgeDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Rhine_Gorge",
   };

   BlackForest: IBuildingDefinition = {
      name: () => $t(L.BlackForest),
      desc: () => $t(L.BlackForestDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Black_Forest",
   };

   SantaClausVillage: IBuildingDefinition = {
      name: () => $t(L.SantaClausVillage),
      desc: () => $t(L.SantaClausVillageDesc),
      input: {},
      output: {},
      construction: { Faith: 500 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Santa_Claus_Village",
   };

   Lapland: IBuildingDefinition = {
      name: () => $t(L.Lapland),
      desc: () => $t(L.LaplandDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Lapland_(Finland)",
   };

   RockefellerCenterChristmasTree: IBuildingDefinition = {
      name: () => $t(L.RockefellerCenterChristmasTree),
      desc: () => $t(L.RockefellerCenterChristmasTreeDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Rockefeller_Center_Christmas_Tree",
   };

   YearOfTheSnake: IBuildingDefinition = {
      name: () => $t(L.YearOfTheSnakeV2),
      desc: () => $t(L.YearOfTheSnakeDescV2),
      input: {},
      output: {},
      construction: { Opera: 500 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Snake_(zodiac)",
   };

   BritishMuseum: IBuildingDefinition = {
      name: () => $t(L.BritishMuseum),
      desc: () => $t(L.BritishMuseumDesc),
      input: {},
      output: {},
      construction: { Tank: 100, Ironclad: 100, Train: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "British_Museum",
   };

   CambridgeUniversity: IBuildingDefinition = {
      name: () => $t(L.CambridgeUniversity),
      desc: () => $t(L.CambridgeUniversityDesc),
      input: {},
      output: {},
      construction: { Philosophy: 100, Culture: 100, Faith: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "University_of_Cambridge",
   };

   TowerBridge: IBuildingDefinition = {
      name: () => $t(L.TowerBridge),
      desc: () => $t(L.TowerBridgeDesc),
      input: {},
      output: {},
      construction: { ReinforcedConcrete: 150, Steel: 150 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Tower_Bridge",
   };

   EastIndiaCompany: IBuildingDefinition = {
      name: () => $t(L.EastIndiaCompany),
      desc: () => $t(L.EastIndiaCompanyDescV2),
      input: {},
      output: {},
      construction: { Bond: 100, Frigate: 100, Gunpowder: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "East_India_Company",
   };

   CerneAbbasGiant: IBuildingDefinition = {
      name: () => $t(L.CerneAbbasGiant),
      desc: () => $t(L.CerneAbbasGiantDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Cerne_Abbas_Giant",
   };

   DuneOfPilat: IBuildingDefinition = {
      name: () => $t(L.DuneOfPilat),
      desc: () => $t(L.DuneOfPilatDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Dune_of_Pilat",
   };

   ArcDeTriomphe: IBuildingDefinition = {
      name: () => $t(L.ArcDeTriomphe),
      desc: () => $t(L.ArcDeTriompheDescV2),
      input: {},
      output: {},
      construction: { Train: 100, GatlingGun: 100, Politics: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Arc_de_Triomphe",
   };

   MontSaintMichel: IBuildingDefinition = {
      name: () => $t(L.MontSaintMichel),
      desc: () => $t(L.MontSaintMichelDesc),
      input: {},
      output: {},
      construction: { Culture: 1000 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Mont-Saint-Michel",
   };

   Louvre: IBuildingDefinition = {
      name: () => $t(L.Louvre),
      desc: () => $t(L.LouvreDesc),
      input: {},
      output: {},
      construction: { Bond: 100, Law: 100, Frigate: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Louvre",
   };

   CentrePompidou: IBuildingDefinition = {
      name: () => $t(L.CentrePompidou),
      desc: () => $t(L.CentrePompidouDesc),
      input: {},
      output: {},
      construction: { TV: 100, Computer: 100, Forex: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Centre_Pompidou",
   };

   EasterBunny: IBuildingDefinition = {
      name: () => $t(L.EasterBunny),
      desc: () => $t(L.EasterBunnyDesc),
      input: {},
      output: {},
      construction: { Bond: 100, Book: 100, Culture: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Easter_Bunny",
   };

   BlueMosque: IBuildingDefinition = {
      name: () => $t(L.BlueMosque),
      desc: () => $t(L.BlueMosqueDesc),
      input: {},
      output: {},
      construction: { Cannon: 100, Lens: 100, Banknote: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Blue_Mosque,_Istanbul",
   };

   TopkapiPalace: IBuildingDefinition = {
      name: () => $t(L.TopkapiPalace),
      desc: () => $t(L.TopkapiPalaceDesc),
      input: {},
      output: {},
      construction: { Biplane: 100, Tank: 100, Ironclad: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Topkapı_Palace",
   };

   Cappadocia: IBuildingDefinition = {
      name: () => $t(L.Cappadocia),
      desc: () => $t(L.CappadociaDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Cappadocia",
   };

   Pamukkale: IBuildingDefinition = {
      name: () => $t(L.Pamukkale),
      desc: () => $t(L.PamukkaleDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Pamukkale",
   };

   MountArarat: IBuildingDefinition = {
      name: () => $t(L.MountArarat),
      desc: () => $t(L.MountAraratDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Mount_Ararat",
   };

   SwissBank: IBuildingDefinition = {
      name: () => $t(L.SwissBank),
      desc: () => $t(L.SwissBankDescV3),
      input: {},
      output: {},
      construction: { Forex: 100, Diplomacy: 100, Radio: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "UBS",
   };

   ItaipuDam: IBuildingDefinition = {
      name: () => $t(L.ItaipuDam),
      desc: () => $t(L.ItaipuDamDesc),
      input: {},
      output: {},
      construction: { Diplomacy: 100, Submarine: 100, ReinforcedConcrete: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Itaipu_Dam",
   };

   CathedralOfBrasilia: IBuildingDefinition = {
      name: () => $t(L.CathedralOfBrasilia),
      desc: () => $t(L.CathedralOfBrasiliaDesc),
      input: {},
      output: {},
      construction: { Biplane: 100, Tank: 100, Ironclad: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Cathedral_of_Brasília",
   };

   Capybara: IBuildingDefinition = {
      name: () => $t(L.Capybara),
      desc: () => $t(L.CapybaraDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Capybara",
   };

   GiantOtter: IBuildingDefinition = {
      name: () => $t(L.GiantOtter),
      desc: () => $t(L.GiantOtterDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Giant_otter",
   };

   Hoatzin: IBuildingDefinition = {
      name: () => $t(L.Hoatzin),
      desc: () => $t(L.HoatzinDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Hoatzin",
   };

   RoyalFlycatcher: IBuildingDefinition = {
      name: () => $t(L.RoyalFlycatcher),
      desc: () => $t(L.RoyalFlycatcherDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Royal_flycatcher",
   };

   GlassFrog: IBuildingDefinition = {
      name: () => $t(L.GlassFrog),
      desc: () => $t(L.GlassFrogDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Glass_frog",
   };

   PygmyMarmoset: IBuildingDefinition = {
      name: () => $t(L.PygmyMarmoset),
      desc: () => $t(L.PygmyMarmosetDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Pygmy_marmoset",
   };

   RedFort: IBuildingDefinition = {
      name: () => $t(L.RedFort),
      desc: () => $t(L.RedFortDesc),
      input: {},
      output: {},
      construction: { Frigate: 100, Rifle: 100, GatlingGun: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Red_Fort",
   };

   SanchiStupa: IBuildingDefinition = {
      name: () => $t(L.SanchiStupa),
      desc: () => $t(L.SanchiStupaDescV2),
      input: {},
      output: {},
      construction: { Garment: 100, Sword: 100, Furniture: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Sanchi_Stupa",
   };

   QutbMinar: IBuildingDefinition = {
      name: () => $t(L.QutbMinar),
      desc: () => $t(L.QutbMinarDescV2),
      input: {},
      output: {},
      construction: { Banknote: 200, Galleon: 200, Knight: 200 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Qutb_Minar",
   };

   GangesRiver: IBuildingDefinition = {
      name: () => $t(L.GangesRiver),
      desc: () => $t(L.GangesRiverDescV3),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Ganges",
   };

   Sundarbans: IBuildingDefinition = {
      name: () => $t(L.Sundarbans),
      desc: () => $t(L.SundarbansDescV2),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Sundarbans",
   };

   BranCastle: IBuildingDefinition = {
      name: () => $t(L.BranCastle),
      desc: () => $t(L.BranCastleDescV2),
      input: {},
      output: {},
      construction: { Coin: 100, Faith: 100, Knight: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Bran_Castle",
   };

   PortOfSingapore: IBuildingDefinition = {
      name: () => $t(L.PortOfSingapore),
      desc: () => $t(L.PortOfSingaporeDesc),
      input: {},
      output: {},
      construction: { Koti: 500 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Port_of_Singapore",
   };

   PortOfRotterdam: IBuildingDefinition = {
      ...this.PortOfSingapore,
      name: () => $t(L.PortOfRotterdam),
      wikipedia: "Port_of_Rotterdam",
   };

   SydneyOperaHouse: IBuildingDefinition = {
      name: () => $t(L.SydneyOperaHouse),
      desc: () => $t(L.SydneyOperaHouseDesc),
      input: {},
      output: {},
      construction: { TV: 500, Radio: 500, Diplomacy: 500 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Sydney_Opera_House",
   };

   SydneyHarbourBridge: IBuildingDefinition = {
      name: () => $t(L.SydneyHarbourBridge),
      desc: () => $t(L.SydneyHarbourBridgeDesc),
      input: {},
      output: {},
      construction: { ReinforcedConcrete: 100, Car: 100, Submarine: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Sydney_Harbour_Bridge",
   };

   GreatOceanRoad: IBuildingDefinition = {
      name: () => $t(L.GreatOceanRoad),
      desc: () => $t(L.GreatOceanRoadDesc),
      input: {},
      output: {},
      construction: { Battleship: 150, Rocket: 150 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Great_Ocean_Road",
   };

   GreatBarrierReef: IBuildingDefinition = {
      name: () => $t(L.GreatBarrierReef),
      desc: () => $t(L.GreatBarrierReefDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Great_Barrier_Reef",
   };

   Uluru: IBuildingDefinition = {
      name: () => $t(L.Uluru),
      desc: () => $t(L.UluruDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Uluru",
   };

   LakeBaikal: IBuildingDefinition = {
      name: () => $t(L.LakeBaikal),
      desc: () => $t(L.LakeBaikalDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Lake_Baikal",
   };

   KizhiPogost: IBuildingDefinition = {
      name: () => $t(L.KizhiPogost),
      desc: () => $t(L.KizhiPogostDescV2),
      input: {},
      output: {},
      construction: { Bond: 100, Law: 100, Frigate: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Kizhi_Pogost",
   };

   Hermitage: IBuildingDefinition = {
      name: () => $t(L.Hermitage),
      desc: () => $t(L.HermitageDesc),
      input: {},
      output: {},
      construction: { Politics: 150, Newspaper: 150 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Hermitage_Museum",
   };

   Sputnik1: IBuildingDefinition = {
      name: () => $t(L.Sputnik1),
      desc: () => $t(L.Sputnik1DescV3),
      input: {},
      output: {},
      construction: { Satellite: 500 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Sputnik_1",
   };

   AkademikLomonosov: IBuildingDefinition = {
      name: () => $t(L.AkademikLomonosov),
      desc: () => $t(L.AkademikLomonosovDescV2),
      input: {},
      output: {},
      construction: { Spacecraft: 500 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Akademik_Lomonosov",
   };

   AuroraBorealis: IBuildingDefinition = {
      name: () => $t(L.AuroraBorealis),
      desc: () => $t(L.AuroraBorealisDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Aurora_Borealis",
   };

   LakeLouise: IBuildingDefinition = {
      name: () => $t(L.LakeLouise),
      desc: () => $t(L.LakeLouiseDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Lake_Louise_(Alberta)",
   };

   DinosaurProvincialPark: IBuildingDefinition = {
      name: () => $t(L.DinosaurProvincialPark),
      desc: () => $t(L.DinosaurProvincialParkDesc, { percent: formatPercent(DinosaurProvincialParkPercent) }),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Dinosaur_Provincial_Park",
   };

   ChateauFrontenac: IBuildingDefinition = {
      name: () => $t(L.ChateauFrontenac),
      desc: () => $t(L.ChateauFrontenacDesc),
      input: {},
      output: {},
      construction: { Tank: 100, Ironclad: 100, Train: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Chateau_Frontenac",
   };

   Habitat67: IBuildingDefinition = {
      name: () => $t(L.Habitat67),
      desc: () => $t(L.Habitat67DescV2),
      input: {},
      output: {},
      construction: { Bitcoin: 500 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Habitat_67",
   };

   WorldTradeOrganization: IBuildingDefinition = {
      name: () => $t(L.WorldTradeOrganization),
      desc: () => $t(L.WorldTradeOrganizationDesc),
      input: {},
      output: {},
      construction: { MutualFund: 100, Koti: 100, TV: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "World_Trade_Organization",
   };

   CothonOfCarthage: IBuildingDefinition = {
      name: () => $t(L.CothonOfCarthage),
      desc: () => $t(L.CothonOfCarthageDesc),
      input: {},
      output: {},
      construction: { SiegeRam: 100, Sword: 100, Furniture: 100 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Cothon",
   };

   AtlasMountains: IBuildingDefinition = {
      name: () => $t(L.AtlasMountains),
      desc: () => $t(L.AtlasMountainsDesc),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Atlas_Mountains",
   };

   Mauritshuis: IBuildingDefinition = {
      name: () => $t(L.Mauritshuis),
      desc: () => $t(L.MauritshuisDesc),
      input: {},
      output: {},
      construction: { Politics: 300 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Mauritshuis",
   };

   Keukenhof: IBuildingDefinition = {
      name: () => $t(L.Keukenhof),
      desc: () => $t(L.KeukenhofDescV2),
      input: {},
      output: {},
      construction: {},
      max: 0,
      special: BuildingSpecial.NaturalWonder,
      wikipedia: "Keukenhof",
   };

   Midsummer: IBuildingDefinition = {
      name: () => $t(L.Midsummer),
      desc: () => $t(L.MidsummerDesc),
      input: {},
      output: {},
      construction: { Alcohol: 300 },
      max: 1,
      special: BuildingSpecial.WorldWonder,
      wikipedia: "Midsummer",
   };

   // #endregion /////////////////////////////////////////////////////////////////////////////////////////////
}
export type Building = keyof BuildingDefinitions;

// This controls whether we should level labels.
export const BuildingShowLevel = new Set<Building>([
   "InternationalSpaceStation",
   "TiangongSpaceStation",
   "MarinaBaySands",
   "PalmJumeirah",
   "AldersonDisk",
   "ONeillCylinder",
   "DysonSphere",
   "StellarEngine",
   "MatrioshkaBrain",
   "LargeHadronCollider",
   "FutureCircularCollider",
   "CologneCathedral",
   "SantaClausVillage",
   "Petra",
   "YearOfTheSnake",
   "EastIndiaCompany",
   "MontSaintMichel",
   "SwissBank",
   "ItaipuDam",
   "ChoghaZanbil",
   "LuxorTemple",
   "BigBen",
   "RedFort",
   "QutbMinar",
   "UnitedNations",
   "PortOfSingapore",
   "PortOfRotterdam",
   "SydneyOperaHouse",
   "SydneyHarbourBridge",
   "GreatOceanRoad",
   "Hermitage",
   "Sputnik1",
   "AkademikLomonosov",
   "ChateauFrontenac",
   "Habitat67",
   "WorldTradeOrganization",
   "CothonOfCarthage",
   "Mauritshuis",
   "Midsummer",
   "CircusMaximus",
   "Colosseum",
   "StatueOfZeus",
   "Parthenon",
   "AbuSimbel",
   "GreatSphinx",
   "GreatWall",
   "YellowCraneTower",
   "PorcelainTower",
   "SanchiStupa",
] satisfies Building[]);

// This controls whether we allow upgrade for multiple levels. e.g. Tradition/Religion/Ideology wonders should NOT allow this!
export const UpgradableWorldWonders = new Set<Building>([
   "InternationalSpaceStation",
   "TiangongSpaceStation",
   "MarinaBaySands",
   "PalmJumeirah",
   "AldersonDisk",
   "ONeillCylinder",
   "DysonSphere",
   "StellarEngine",
   "MatrioshkaBrain",
   "LargeHadronCollider",
   "FutureCircularCollider",
   "CologneCathedral",
   "SantaClausVillage",
   "YearOfTheSnake",
   "SwissBank",
   "ItaipuDam",
   "UnitedNations",
   "RedFort",
   "QutbMinar",
   "PortOfSingapore",
   "PortOfRotterdam",
   "SydneyOperaHouse",
   "SydneyHarbourBridge",
   "GreatOceanRoad",
   "Hermitage",
   "Sputnik1",
   "AkademikLomonosov",
   "ChateauFrontenac",
   "Habitat67",
   "WorldTradeOrganization",
   "CothonOfCarthage",
   "Midsummer",
   "CircusMaximus",
   "Colosseum",
   "StatueOfZeus",
   "Parthenon",
   "AbuSimbel",
   "GreatSphinx",
   "GreatWall",
   "YellowCraneTower",
   "PorcelainTower",
   "SanchiStupa",
] satisfies Building[]);

// Include buildings here that does not really cost construction resources to upgrade
export const IgnoreBuildingUpgradeValue = new Set<Building>([
   "Petra",
   "EastIndiaCompany",
   "BranCastle",
   "Superintelligence",
] satisfies Building[]);

// The base of the exponential cost. Default is 1.5
export const WonderCostBase: Partial<Record<Building, number>> = {
   SydneyOperaHouse: 5,
   Midsummer: 5,
   GreatOceanRoad: 1.7,
   WorldTradeOrganization: 2,
   StatueOfZeus: 5,
   AbuSimbel: 2,
   Colosseum: 2,
   GreatSphinx: 5,
   GreatWall: 5,
   SanchiStupa: 4,
};

// This is used for the initial placement of natural wonders.
export const NaturalWonderMaxRange: Partial<Record<Building, number>> = {
   Poseidon: 1,
   NileRiver: 1,
   ZagrosMountains: 1,
   RhineGorge: 2,
   Lapland: 2,
   Cappadocia: 3,
   MountArarat: 2,

   Capybara: 3,
   GiantOtter: 3,
   Hoatzin: 3,
   RoyalFlycatcher: 3,
   GlassFrog: 3,
   PygmyMarmoset: 3,

   GangesRiver: 2,
   Uluru: 3,
   LakeBaikal: 4,
   AuroraBorealis: 4,
   AtlasMountains: 6,
   Keukenhof: 3,
};
