import { $t, L } from "../../../shared/utilities/i18n";
import { playClick } from "../visuals/Sound";
import { hideModal } from "./GlobalModal";

export function BlueprintModal({
   title,
   disabled,
   onAccept,
   children,
}: React.PropsWithChildren<{
   title: string;
   disabled?: boolean;
   onAccept: () => void;
}>): React.ReactNode {
   return (
      <div className="window modal-window">
         <div className="title-bar">
            <div className="title-bar-text">{title}</div>
         </div>
         <div className="window-body">
            {children}
            <div className="row mt15 jcc modal-actions">
               <button
                  className="text-strong"
                  disabled={disabled}
                  onClick={() => {
                     playClick();
                     onAccept();
                  }}
               >
                  {$t(L.BlueprintAccept)}
               </button>
               <button
                  onClick={() => {
                     playClick();
                     hideModal();
                  }}
               >
                  {$t(L.Cancel)}
               </button>
            </div>
         </div>
      </div>
   );
}
