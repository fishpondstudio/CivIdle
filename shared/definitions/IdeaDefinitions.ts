import { Config } from "../logic/Config";
import { GlobalMultiplierNames } from "../logic/TickLogic";
import { forEach } from "../utilities/Helper";
import type { Upgrade } from "./UpgradeDefinitions";

export interface IdeaConfig {
   upgrade: Upgrade;
}

export interface IdeaDefinition<T> extends IdeaConfig {
   requires: T[];
   wikipedia?: string;
}

export class CarthaginianIdeasDefinitions {
   RiseOfPunic: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "RiseOfPunic",
      requires: [],
   };
   PhoenicianAlphabet: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "PhoenicianAlphabet",
      requires: ["RiseOfPunic"],
   };
   HillfortSettlements: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "HillfortSettlements",
      requires: ["RiseOfPunic"],
   };
   PunicCoinage: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "PunicCoinage",
      requires: ["RitualSanctuaries"],
   };
   RitualSanctuaries: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "RitualSanctuaries",
      requires: ["PhoenicianAlphabet"],
   };
   IrrigatedEstate: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "IrrigatedEstate",
      requires: ["RitualSanctuaries"],
   };
   GranaryAdministration: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "GranaryAdministration",
      requires: ["IrrigatedEstate"],
   };
   HarborWarehouse: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "HarborWarehouse",
      requires: ["GranaryAdministration"],
   };
   PunicLegalCodex: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "PunicLegalCodex",
      requires: ["CouncilOfElders"],
   };
   TreatyDiplomacy: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "TreatyDiplomacy",
      requires: ["AlpineLogistics"],
   };
   WarElephants: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "WarElephants",
      requires: ["HillfortSettlements"],
   };
   HannibalStrategy: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "HannibalStrategy",
      requires: ["WarElephants"],
   };
   MerchantFleet: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "MerchantFleet",
      requires: ["PunicCoinage"],
   };
   CaravansaryNetwork: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "CaravansaryNetwork",
      requires: ["MerchantFleet"],
   };
   MediterraneanTrades: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "MediterraneanTrades",
      requires: ["CaravansaryNetwork"],
   };
   CouncilOfElders: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "CouncilOfElders",
      requires: ["HarborWarehouse"],
   };
   SuffeteAdministration: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "SuffeteAdministration",
      requires: ["CothonDockyards"],
   };
   BerberAlliance: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "BerberAlliance",
      requires: ["TreatyDiplomacy"],
   };
   SacredBand: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "SacredBand",
      requires: ["WarElephants"],
   };
   NavalSiegecraft: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "NavalSiegecraft",
      requires: ["SacredBand"],
   };
   CothonDockyards: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "CothonDockyards",
      requires: ["NavalSiegecraft"],
   };
   PurpleDyeMonopoly: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "PurpleDyeMonopoly",
      requires: ["CaravansaryNetwork"],
   };
   PunicGoldenAge: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "PunicGoldenAge",
      requires: ["PurpleDyeMonopoly"],
   };
   IberianColonies: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "IberianColonies",
      requires: ["MediterraneanTrades"],
   };
   AlpineLogistics: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "AlpineLogistics",
      requires: ["PincerMovement"],
   };
   PincerMovement: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "PincerMovement",
      requires: ["HannibalStrategy"],
   };
   MercenaryCommand: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "MercenaryCommand",
      requires: ["AlpineLogistics"],
   };
   ExarchateOfAfrica: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "ExarchateOfAfrica",
      requires: ["SuffeteAdministration"],
   };
   ChurchOfCarthage: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "ChurchOfCarthage",
      requires: ["HarborWarehouse"],
   };
   MedinaOfTunis: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "MedinaOfTunis",
      requires: ["CothonDockyards"],
   };
   ProvinceOfIfriqiya: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "ProvinceOfIfriqiya",
      requires: ["MercenaryCommand"],
   };
   HafsidDynasty: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "HafsidDynasty",
      requires: ["MedinaOfTunis"],
   };
   AcropoliumOfCarthage: IdeaDefinition<CarthaginianIdea> = {
      upgrade: "AcropoliumOfCarthage",
      requires: ["ChurchOfCarthage"],
   };
}

export type CarthaginianIdea = keyof CarthaginianIdeasDefinitions;
export const CarthaginianIdeas = new CarthaginianIdeasDefinitions();

export class SuperintelligenceIdeasDefinitions {
   ProteinFolding: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "ProteinFolding",
      wikipedia: "Protein_folding",
      requires: [],
   };
   AntibioticResistance: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "AntibioticResistance",
      wikipedia: "Antimicrobial_resistance",
      requires: ["ProteinFolding"],
   };
   Cancer: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "Cancer",
      wikipedia: "Cancer",
      requires: ["AntibioticResistance"],
   };
   Aging: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "Aging",
      wikipedia: "Ageing",
      requires: ["Cancer"],
   };
   OriginOfLife: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "OriginOfLife",
      wikipedia: "Abiogenesis",
      requires: ["Aging"],
   };

   TuringTest: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "TuringTest",
      wikipedia: "Turing_test",
      requires: [],
   };
   QuantumComputing: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "QuantumComputing",
      wikipedia: "Quantum_computing",
      requires: ["TuringTest"],
   };
   PVsNP: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "PVsNP",
      wikipedia: "P_versus_NP_problem",
      requires: ["QuantumComputing"],
   };
   Consciousness: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "Consciousness",
      wikipedia: "Consciousness",
      requires: ["PVsNP"],
   };
   AlignmentProblem: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "AlignmentProblem",
      wikipedia: "AI_alignment",
      requires: ["Consciousness"],
   };

   NuclearFusion: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "NuclearFusion",
      wikipedia: "Nuclear_fusion",
      requires: [],
   };
   RoomTemperatureSuperconductor: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "RoomTemperatureSuperconductor",
      wikipedia: "Room-temperature_superconductor",
      requires: ["NuclearFusion"],
   };
   NavierStokes: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "NavierStokes",
      wikipedia: "Navier%E2%80%93Stokes_existence_and_smoothness",
      requires: ["RoomTemperatureSuperconductor"],
   };
   DarkMatter: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "DarkMatter",
      wikipedia: "Dark_matter",
      requires: ["NavierStokes"],
   };
   QuantumGravity: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "QuantumGravity",
      wikipedia: "Quantum_gravity",
      requires: ["DarkMatter"],
   };

   FourColorTheorem: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "FourColorTheorem",
      wikipedia: "Four_color_theorem",
      requires: [],
   };
   FermatsLastTheorem: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "FermatsLastTheorem",
      wikipedia: "Fermat%27s_Last_Theorem",
      requires: ["FourColorTheorem"],
   };
   PoincareConjecture: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "PoincareConjecture",
      wikipedia: "Poincar%C3%A9_conjecture",
      requires: ["FermatsLastTheorem"],
   };
   GoldbachConjecture: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "GoldbachConjecture",
      wikipedia: "Goldbach%27s_conjecture",
      requires: ["PoincareConjecture"],
   };
   RiemannHypothesis: IdeaDefinition<SuperintelligenceIdea> = {
      upgrade: "RiemannHypothesis",
      wikipedia: "Riemann_hypothesis",
      requires: ["GoldbachConjecture"],
   };
}

export type SuperintelligenceIdea = keyof SuperintelligenceIdeasDefinitions;
export const SuperintelligenceIdeas = new SuperintelligenceIdeasDefinitions();

export function getIdeaDesc(upgrade: Upgrade): string {
   const result: string[] = [];
   const config = Config.Upgrade[upgrade];
   forEach(config.globalMultiplier, (key, value) => {
      result.push(`+${value} ${GlobalMultiplierNames[key]()}`);
   });
   config.additionalUpgrades?.().forEach((upgrade) => {
      result.push(upgrade);
   });
   return result.join(", ");
}
