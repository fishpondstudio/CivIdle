import type React from "react";
import type { FunctionComponent } from "react";
import type { Building } from "../../../shared/definitions/BuildingDefinitions";
import { isSpecialBuilding } from "../../../shared/logic/BuildingLogic";
import { Config } from "../../../shared/logic/Config";
import type { GameState } from "../../../shared/logic/GameState";
import { getTypeBuildings } from "../../../shared/logic/IntraTickCache";
import type { ITileData } from "../../../shared/logic/Tile";
import type { Tile } from "../../../shared/utilities/Helper";
import { useGameState } from "../Global";
import { Singleton } from "../utilities/Singleton";
import { AkademikLomonosovBuildingBody } from "./AkademikLomonosovBuildingBody";
import { BranCastleBuildingBody } from "./BranCastleBuildingBody";
import { BritishMuseumBuildingBody } from "./BritishMuseumBuildingBody";
import { BroadwayBuildingBody } from "./BroadwayBuildingBody";
import { CathedralOfBrasiliaBuildingBody } from "./CathedralOfBrasiliaBuildingBody";
import { CentrePompidouBuildingBody } from "./CentrePompidouBuildingBody";
import { ChateauFrontenacBuildingBody } from "./ChateauFrontenacBuildingBody";
import { CothonOfCarthageBuildingBody } from "./CothonOfCarthageBuildingBody";
import { DefaultBuildingBody } from "./DefaultBuildingBody";
import { DinosaurProvincialParkBuildingBody } from "./DinosaurProvincialParkBuildingBody";
import { EastIndiaCompanyBuildingBody } from "./EastIndiaCompanyBuildingBody";
import { EuphratesRiverBuildingBody } from "./EuphratesRiverBuildingBody";
import { GrandBazaarBuildingBody } from "./GrandBazaarBuildingBody";
import { HagiaSophiaBuildingBody } from "./HagiaSophiaBuildingBody";
import { HeadquarterBuildingBody } from "./HeadquarterBuildingBody";
import { FormatNumber } from "./HelperComponents";
import { IdeologyBuildingBody } from "./IdeologyBuildingBody";
import { ItaipuDamBuildingBody } from "./ItaipuDamBuildingBody";
import { KizhiPogostBuildingBody } from "./KizhiPogostBuildingBody";
import { LoadingPage, LoadingPageStage } from "./LoadingPage";
import { LouvreBuildingBody } from "./LouvreBuildingBody";
import { MarketBuildingBody } from "./MarketBuildingBody";
import { MauritshuisBuildingBody } from "./MauritshuisBuildingBody";
import { MenuComponent } from "./MenuComponent";
import { MontSaintMichelBuildingBody } from "./MontSaintMichelBuildingBody";
import { PetraBuildingBody } from "./PetraBuildingBody";
import { PlayerTradeBuildingBody } from "./PlayerTradeBuildingBody";
import { ReligionBuildingBody } from "./ReligionBuildingBody";
import { SaviorOnSpilledBloodBuildingBody as AuroraBorealisBuildingBody } from "./SaviorOnSpilledBloodBuildingBody";
import { ScienceProductionWonderBuildingBody } from "./ScienceProductionWonderBuildingBody";
import { StatisticsBuildingBody } from "./StatisticsBuildingBody";
import { SuperintelligenceBuildingBody } from "./SuperintelligenceBuildingBody";
import { SwissBankBuildingBody } from "./SwissBankBuildingBody";
import { TheMetBuildingBody } from "./TheMetBuildingBody";
import { TitleBarComponent } from "./TitleBarComponent";
import { ToggleWonderBuildingBody } from "./ToggleableWonderBuildingBody";
import { TowerBridgeBuildingBody } from "./TowerBridgeBuildingBody";
import { TraditionBuildingBody } from "./TraditionBuildingBody";
import { UnitedNationsBuildingBody } from "./UnitedNationsBuildingBody";
import { UpgradableWonderBuildingBody } from "./UpgradableWonderBuildingBody";
import { WarehouseBuildingBody } from "./WarehouseBuildingBody";
import { WorldTradeOrganizationBuildingBody } from "./WorldTradeOrganizationBuildingBody";
import { ZugspitzeBuildingBody } from "./ZugspitzeBuildingBody";

const BuildingBodyOverride: Partial<Record<Building, FunctionComponent<IBuildingComponentProps>>> = {
   Headquarter: HeadquarterBuildingBody,
   Market: MarketBuildingBody,
   Statistics: StatisticsBuildingBody,
   Caravansary: PlayerTradeBuildingBody,
   Warehouse: WarehouseBuildingBody,
   Petra: PetraBuildingBody,
   OxfordUniversity: ScienceProductionWonderBuildingBody,
   StPetersBasilica: ScienceProductionWonderBuildingBody,
   ProphetsMosque: ScienceProductionWonderBuildingBody,
   GreatDagonPagoda: ScienceProductionWonderBuildingBody,
   Pantheon: ScienceProductionWonderBuildingBody,
   Atomium: ScienceProductionWonderBuildingBody,
   GrandBazaar: GrandBazaarBuildingBody,
   UnitedNations: UnitedNationsBuildingBody,
   ChoghaZanbil: TraditionBuildingBody,
   Broadway: BroadwayBuildingBody,
   TheMet: TheMetBuildingBody,
   LuxorTemple: ReligionBuildingBody,
   BigBen: IdeologyBuildingBody,
   EuphratesRiver: EuphratesRiverBuildingBody,
   ZigguratOfUr: ToggleWonderBuildingBody,
   HagiaSophia: HagiaSophiaBuildingBody,
   InternationalSpaceStation: UpgradableWonderBuildingBody,
   TiangongSpaceStation: UpgradableWonderBuildingBody,
   MarinaBaySands: UpgradableWonderBuildingBody,
   PalmJumeirah: UpgradableWonderBuildingBody,
   AldersonDisk: UpgradableWonderBuildingBody,
   ONeillCylinder: UpgradableWonderBuildingBody,
   DysonSphere: UpgradableWonderBuildingBody,
   StellarEngine: UpgradableWonderBuildingBody,
   MatrioshkaBrain: UpgradableWonderBuildingBody,
   LargeHadronCollider: UpgradableWonderBuildingBody,
   FutureCircularCollider: UpgradableWonderBuildingBody,
   CologneCathedral: UpgradableWonderBuildingBody,
   Zugspitze: ZugspitzeBuildingBody,
   SantaClausVillage: UpgradableWonderBuildingBody,
   YearOfTheSnake: UpgradableWonderBuildingBody,
   BritishMuseum: BritishMuseumBuildingBody,
   TowerBridge: TowerBridgeBuildingBody,
   EastIndiaCompany: EastIndiaCompanyBuildingBody,
   MontSaintMichel: MontSaintMichelBuildingBody,
   Louvre: LouvreBuildingBody,
   CentrePompidou: CentrePompidouBuildingBody,
   SwissBank: SwissBankBuildingBody,
   ItaipuDam: ItaipuDamBuildingBody,
   CathedralOfBrasilia: CathedralOfBrasiliaBuildingBody,
   RedFort: UpgradableWonderBuildingBody,
   QutbMinar: UpgradableWonderBuildingBody,
   BranCastle: BranCastleBuildingBody,
   PortOfSingapore: UpgradableWonderBuildingBody,
   PortOfRotterdam: UpgradableWonderBuildingBody,
   SydneyOperaHouse: UpgradableWonderBuildingBody,
   SydneyHarbourBridge: UpgradableWonderBuildingBody,
   GreatOceanRoad: UpgradableWonderBuildingBody,
   KizhiPogost: KizhiPogostBuildingBody,
   Hermitage: UpgradableWonderBuildingBody,
   AuroraBorealis: AuroraBorealisBuildingBody,
   Sputnik1: UpgradableWonderBuildingBody,
   AkademikLomonosov: AkademikLomonosovBuildingBody,
   ChateauFrontenac: ChateauFrontenacBuildingBody,
   DinosaurProvincialPark: DinosaurProvincialParkBuildingBody,
   Habitat67: UpgradableWonderBuildingBody,
   WorldTradeOrganization: WorldTradeOrganizationBuildingBody,
   CothonOfCarthage: CothonOfCarthageBuildingBody,
   Mauritshuis: MauritshuisBuildingBody,
   Midsummer: UpgradableWonderBuildingBody,
   CircusMaximus: UpgradableWonderBuildingBody,
   Colosseum: UpgradableWonderBuildingBody,
   StatueOfZeus: UpgradableWonderBuildingBody,
   Parthenon: UpgradableWonderBuildingBody,
   AbuSimbel: UpgradableWonderBuildingBody,
   GreatSphinx: UpgradableWonderBuildingBody,
   GreatWall: UpgradableWonderBuildingBody,
   YellowCraneTower: UpgradableWonderBuildingBody,
   PorcelainTower: UpgradableWonderBuildingBody,
   Superintelligence: SuperintelligenceBuildingBody,
   SanchiStupa: UpgradableWonderBuildingBody,
};

export function BuildingPage(props: { tile: ITileData }): React.ReactNode {
   const { tile } = props;
   if (tile.building == null) {
      Singleton().routeTo(LoadingPage, { stage: LoadingPageStage.LoadSave });
      return null;
   }
   const building = tile.building;
   const gs = useGameState();
   const definition = Config.Building[building.type];
   const Body = BuildingBodyOverride[building.type] ?? DefaultBuildingBody;
   let titleBarContent = null;
   if (!isSpecialBuilding(building.type)) {
      const buildingByType = getTypeBuildings(gs);
      const buildingCount = buildingByType.get(building.type)?.size ?? 0;
      titleBarContent = <span>({<FormatNumber value={buildingCount} />})</span>;
   }
   return (
      <div className="window">
         <TitleBarComponent>
            {definition.name()} {titleBarContent}
         </TitleBarComponent>
         <MenuComponent />
         <Body {...props} gameState={gs} xy={tile.tile} />
      </div>
   );
}

export interface IBuildingComponentProps {
   gameState: GameState;
   xy: Tile;
}
