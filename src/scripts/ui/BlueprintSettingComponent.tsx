import type { BlueprintSettingKey } from "../../../shared/logic/BlueprintLogic";
import { $t, L } from "../../../shared/utilities/i18n";
import { playClick } from "../visuals/Sound";

const SettingNames: Record<BlueprintSettingKey, () => string> = {
   capacity: () => $t(L.AdjustBuildingCapacity),
   productionPriority: () => $t(L.ProductionPriority),
   constructionPriority: () => $t(L.ConstructionPriority),
   stockpileCapacity: () => $t(L.StockpileSettings),
   stockpileMax: () => $t(L.StockpileMax),
   inputMode: () => $t(L.ResourceTransportPreference),
   level: () => $t(L.Level),
};

export function BlueprintSettingComponent({
   settingKey,
   selected,
   onChange,
   children,
}: React.PropsWithChildren<{
   settingKey: BlueprintSettingKey;
   selected: Set<BlueprintSettingKey>;
   onChange: (selected: Set<BlueprintSettingKey>) => void;
}>): React.ReactNode {
   return (
      <div className="row mt5">
         <div className="f1">{SettingNames[settingKey]()}</div>
         {children}
         <div
            className="ml10 pointer"
            onClick={() => {
               playClick();
               const result = new Set(selected);
               if (!result.delete(settingKey)) {
                  result.add(settingKey);
               }
               onChange(result);
            }}
         >
            {selected.has(settingKey) ? (
               <div className="m-icon text-green">toggle_on</div>
            ) : (
               <div className="m-icon text-grey">toggle_off</div>
            )}
         </div>
      </div>
   );
}
