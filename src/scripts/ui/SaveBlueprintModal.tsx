import { useState } from "react";
import {
   BlueprintSettingKeys,
   isBlueprintNameTaken,
   isBlueprintNameValid,
   MAX_BLUEPRINT_NAME_LENGTH,
   normalizeBlueprintName,
   type BlueprintSettingKey,
} from "../../../shared/logic/BlueprintLogic";
import { getGameOptions } from "../../../shared/logic/GameStateLogic";
import { $t, L } from "../../../shared/utilities/i18n";
import { BlueprintModal } from "./BlueprintModal";
import { BlueprintSettingComponent } from "./BlueprintSettingComponent";
import { hideModal } from "./GlobalModal";

export function SaveBlueprintModal({
   onSave,
}: { onSave: (name: string, settingKeys: Set<BlueprintSettingKey>) => void }): React.ReactNode {
   const [name, setName] = useState("");
   const [keys, setKeys] = useState(new Set<BlueprintSettingKey>(BlueprintSettingKeys));
   const isEmpty = !name.trim();
   let error: string | null = null;
   if (!isEmpty && !isBlueprintNameValid(name)) {
      error = $t(L.BlueprintNameInvalid);
   } else if (!isEmpty && isBlueprintNameTaken(name, getGameOptions().blueprints)) {
      error = $t(L.BlueprintNameTaken);
   }
   return (
      <BlueprintModal
         title={$t(L.BlueprintSave)}
         disabled={isEmpty || error !== null}
         onAccept={() => {
            onSave(normalizeBlueprintName(name), keys);
            hideModal();
         }}
      >
         <input
            className="w100"
            type="text"
            autoFocus
            maxLength={MAX_BLUEPRINT_NAME_LENGTH}
            placeholder={$t(L.BlueprintName)}
            value={name}
            onChange={(e) => setName(e.target.value)}
         />
         {error ? <div className="text-red mt5">{error}</div> : null}
         <fieldset className="mt10">
            <legend>{$t(L.BlueprintSettingsToSave)}</legend>
            {BlueprintSettingKeys.map((key) => (
               <BlueprintSettingComponent key={key} settingKey={key} selected={keys} onChange={setKeys} />
            ))}
         </fieldset>
      </BlueprintModal>
   );
}
