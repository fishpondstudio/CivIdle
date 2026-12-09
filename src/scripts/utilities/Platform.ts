import { SteamClient, isSteam } from "../rpc/SteamClient";

function isWebUrl(url: string): boolean {
   try {
      const protocol = new URL(url).protocol;
      return protocol === "https:" || protocol === "http:" || protocol === "mailto:";
   } catch {
      return false;
   }
}

export function openUrl(url: string): void {
   if (!isWebUrl(url)) {
      console.warn("Refusing to open non-web url", url);
      return;
   }
   if (isSteam()) {
      SteamClient.openUrl(url);
      return;
   }
   window.open(url, "_blank", "noopener,noreferrer");
}
