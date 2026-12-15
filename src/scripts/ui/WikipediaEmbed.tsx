import { memo, useEffect, useState } from "react";
import { $t, L } from "../../../shared/utilities/i18n";
import { openUrl } from "../utilities/Platform";

const WikipediaCache = new Map<string, string>();

export const WikipediaEmbed = memo(function WikipediaEmbed({
   wikipedia,
   name,
   className,
}: { wikipedia: string; name: string; className: string }) {
   const [srcDoc, setSrcDoc] = useState<string | null | undefined>(() => WikipediaCache.get(wikipedia));
   useEffect(() => {
      if (srcDoc !== undefined) {
         return;
      }
      const controller = new AbortController();
      fetch(`https://en.wikipedia.org/api/rest_v1/page/mobile-html/${wikipedia}?redirect=true`, {
         signal: controller.signal,
      })
         .then(async (response) => {
            if (!response.ok) {
               throw new Error(response.statusText);
            }
            const html = (await response.text())
               .replaceAll(`src="//`, `src="https://`)
               .replaceAll(`href="//`, `href="https://`);
            WikipediaCache.set(wikipedia, html);
            setSrcDoc(html);
         })
         .catch(() => {
            if (!controller.signal.aborted) {
               setSrcDoc(null);
            }
         });
      return () => controller.abort();
   }, [wikipedia, srcDoc]);

   if (srcDoc === null) {
      return (
         <button className={className} onClick={() => openUrl(`https://en.wikipedia.org/wiki/${wikipedia}`)}>
            {$t(L.ViewOnWikipedia, { name })}
         </button>
      );
   }
   // Without a sandbox, a srcdoc frame has the origin of the game and its scripts could reach
   // the Steam IPC bridge. The sandbox has no allow-same-origin on purpose.
   return (
      <iframe
         className={className}
         srcDoc={srcDoc}
         sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
         style={{ width: "100%", height: "40rem", background: "#fff" }}
      />
   );
});
