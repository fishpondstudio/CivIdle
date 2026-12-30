import { useState } from "react";
import { importBlueprint, type IBlueprint } from "../../../shared/logic/BlueprintLogic";
import { $t, L } from "../../../shared/utilities/i18n";
import { playError } from "../visuals/Sound";
import { BlueprintModal } from "./BlueprintModal";
import { hideModal, showToast } from "./GlobalModal";

export function ImportBlueprintModal({
   onImport,
}: { onImport: (blueprint: IBlueprint) => void }): React.ReactNode {
   const [text, setText] = useState("");
   return (
      <BlueprintModal
         title={$t(L.BlueprintImport)}
         disabled={!text.trim()}
         onAccept={() => {
            const blueprint = importBlueprint(text);
            if (!blueprint) {
               playError();
               showToast($t(L.BlueprintImportInvalid));
               return;
            }
            onImport(blueprint);
            hideModal();
         }}
      >
         <input
            className="w100"
            type="text"
            autoFocus
            placeholder={$t(L.BlueprintImportPlaceholder)}
            value={text}
            onChange={(e) => setText(e.target.value)}
         />
      </BlueprintModal>
   );
}
