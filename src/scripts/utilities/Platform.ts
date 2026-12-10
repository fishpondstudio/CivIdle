import { SteamClient, isSteam } from "../rpc/SteamClient";

const EXTERNAL_URL_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

/**
 * Only web and mail links are ever opened outside the game. The Electron main process does the same check
 * again (electron/src/Security.ts)
 */
export function isSafeExternalUrl(url: unknown): url is string {
   if (typeof url !== "string") {
      return false;
   }
   try {
      return EXTERNAL_URL_PROTOCOLS.has(new URL(url).protocol);
   } catch (error) {
      return false;
   }
}

export function openUrl(url: string): void {
   if (!isSafeExternalUrl(url)) {
      console.error("openUrl: URL is not allowed");
      return;
   }
   if (isSteam()) {
      SteamClient.openUrl(url);
      return;
   }
   // noopener: the opened page must not get a handle (window.opener) to the game
   window.open(url, "_blank", "noopener,noreferrer");
}
