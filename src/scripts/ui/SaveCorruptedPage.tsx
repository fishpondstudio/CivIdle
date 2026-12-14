import { Config } from "../../../shared/logic/Config";
import { DISCORD_URL } from "../../../shared/logic/Constants";
import { getGameOptions } from "../../../shared/logic/GameStateLogic";
import { getPermanentGreatPeopleCount } from "../../../shared/logic/RebirthLogic";
import { firstKeyOf, forEach, rejectIn, uuid4 } from "../../../shared/utilities/Helper";
import { hardReset, resetToCity, saveGame } from "../Global";
import { client, connectWebSocket, isConnected } from "../rpc/RPCClient";
import { SteamClient, isSteam } from "../rpc/SteamClient";
import { openUrl } from "../utilities/Platform";
import { showToast } from "./GlobalModal";

export function SaveCorruptedPage(): React.ReactNode {
   return (
      <div className="error-page">
         <div className="title">Save File Corrupted</div>
         <div>
            Your save file is corrupted. To recover from local backups:
            <div
               className="pointer"
               onClick={() => {
                  if (isSteam()) SteamClient.openBackupSaveFolder();
               }}
            >
               - Open backup folder (Steam only)
            </div>
            <div
               className="pointer"
               onClick={() => {
                  if (isSteam()) SteamClient.openMainSaveFolder();
               }}
            >
               - Open main save folder (Steam only)
            </div>
            <div
               className="pointer"
               onClick={() => {
                  openUrl("https://cividle.com/images/recovery.png");
               }}
            >
               - Open detailed instructions (Steam only)
            </div>
            <div className="mt10">You can also try the following:</div>
            <div
               className="pointer"
               onClick={() => {
                  if (isSteam()) SteamClient.openLogFolder();
               }}
            >
               - Open log folder (Steam only)
            </div>
            <div className="pointer" onClick={() => recoverFromServer(true)}>
               - Recover from server (more outdated than local backups)
            </div>
            <div
               className="pointer"
               onClick={() => {
                  hardReset().then(() => {
                     window.location.reload();
                  });
               }}
            >
               - Hard reset and reload the game
            </div>
            <div
               className="pointer"
               onClick={() => {
                  openUrl(DISCORD_URL);
               }}
            >
               - Join Discord server
            </div>
         </div>
      </div>
   );
}

const CONNECT_TIMEOUT_SEC = 30;
const REQUEST_TIMEOUT_SEC = 10;
let isRecovering = false;
let pendingConnect: Promise<unknown> | null = null;

export async function recoverFromServer(connect = false): Promise<void> {
   if (isRecovering) {
      return;
   }
   isRecovering = true;
   try {
      if (connect && !isConnected()) {
         // A connection attempt cannot be cancelled once it has started. After a timeout the next click
         // waits for the attempt that is still running, so that two never run side by side
         pendingConnect ??= connectWebSocket().finally(() => {
            pendingConnect = null;
         });
         await Promise.race([pendingConnect, rejectIn(CONNECT_TIMEOUT_SEC, "Connection Timeout")]);
      }
      if (!isConnected()) {
         throw new Error("You are not connected to the server");
      }
      const serverOptions = await Promise.race([
         client.getOptionsFromServer(),
         rejectIn<undefined>(REQUEST_TIMEOUT_SEC, "Request Timeout"),
      ]);
      if (!serverOptions) {
         throw new Error("No server record found");
      }
      forEach(serverOptions.greatPeople, (gp) => {
         if (!Config.GreatPerson[gp]) {
            delete serverOptions.greatPeople[gp];
         }
      });
      const clientOptions = getGameOptions();
      // Written as a negated ">" so that a count that is not a number is refused as well
      if (!(getPermanentGreatPeopleCount(serverOptions) > getPermanentGreatPeopleCount(clientOptions))) {
         throw new Error("The server record does not have more great people shards than your current save");
      }
      await resetToCity(uuid4(), firstKeyOf(Config.City)!, 0);
      clientOptions.ageWisdom = serverOptions.ageWisdom;
      clientOptions.greatPeople = serverOptions.greatPeople;
      clientOptions.timelessWisdom = serverOptions.timelessWisdom ?? 0;
      // Choices that are not picked yet belong to the prestige that is being replaced. Keeping them would
      // add them on top of the restored one
      clientOptions.greatPeopleChoicesV2 = [];
      await saveGame();
      window.location.reload();
   } catch (error) {
      showToast(`Failed to recover from server. ${error}`);
   } finally {
      isRecovering = false;
   }
}
