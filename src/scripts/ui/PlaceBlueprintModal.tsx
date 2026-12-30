import { useState } from "react";
import {
   BlueprintSettingKeys,
   getBlueprintSettingKeys,
   hasUpgradableBuilding,
   MAX_BLUEPRINT_LEVEL,
   type BlueprintSettingKey,
   type IBlueprint,
} from "../../../shared/logic/BlueprintLogic";
import { safeParseInt } from "../../../shared/utilities/Helper";
import { $t, L } from "../../../shared/utilities/i18n";
import { BlueprintModal } from "./BlueprintModal";
import { BlueprintSettingComponent } from "./BlueprintSettingComponent";
import { hideModal } from "./GlobalModal";

export function PlaceBlueprintModal({
   blueprint,
   onPlace,
}: {
   blueprint: IBlueprint;
   onPlace: (settingKeys: Set<BlueprintSettingKey>, level: number | null) => void;
}): React.ReactNode {
   const savedKeys = getBlueprintSettingKeys(blueprint);
   const canSetLevel = hasUpgradableBuilding(blueprint);
   const [keys, setKeys] = useState(savedKeys);
   const [level, setLevel] = useState("");
   const visibleKeys = BlueprintSettingKeys.filter((key) =>
      key === "level" ? canSetLevel : savedKeys.has(key),
   );
   return (
      <BlueprintModal
         title={$t(L.BlueprintPlaceConfirm)}
         disabled={keys.has("level") && !savedKeys.has("level") && !level}
         onAccept={() => {
            hideModal();
            onPlace(keys, keys.has("level") && level ? safeParseInt(level) : null);
         }}
      >
         <div>{blueprint.name}</div>
         {visibleKeys.length > 0 ? (
            <fieldset className="mt10">
               <legend>{$t(L.BlueprintSettingsToApply)}</legend>
               {visibleKeys.map((key) => (
                  <BlueprintSettingComponent key={key} settingKey={key} selected={keys} onChange={setKeys}>
                     {key === "level" ? (
                        <input
                           type="text"
                           inputMode="numeric"
                           className="text-right"
                           style={{ width: "10rem" }}
                           disabled={!keys.has(key)}
                           maxLength={String(MAX_BLUEPRINT_LEVEL).length}
                           placeholder={
                              savedKeys.has(key) ? $t(L.BlueprintSavedLevel) : `1-${MAX_BLUEPRINT_LEVEL}`
                           }
                           value={level}
                           onChange={(e) =>
                              setLevel(e.target.value.replace(/[^0-9]/g, "").replace(/^0+/, ""))
                           }
                        />
                     ) : null}
                  </BlueprintSettingComponent>
               ))}
            </fieldset>
         ) : null}
      </BlueprintModal>
   );
}
