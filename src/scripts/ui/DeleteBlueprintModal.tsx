import type { IBlueprint } from "../../../shared/logic/BlueprintLogic";
import { $t, L } from "../../../shared/utilities/i18n";
import { BlueprintModal } from "./BlueprintModal";
import { hideModal } from "./GlobalModal";

export function DeleteBlueprintModal({
   blueprint,
   onDelete,
}: { blueprint: IBlueprint; onDelete: () => void }): React.ReactNode {
   return (
      <BlueprintModal
         title={$t(L.BlueprintDeleteConfirm)}
         onAccept={() => {
            onDelete();
            hideModal();
         }}
      >
         <div>{blueprint.name}</div>
      </BlueprintModal>
   );
}
