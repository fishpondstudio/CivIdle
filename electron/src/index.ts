import { init, shutdown, type Client } from "@fishpondstudio/steamworks.js";
import { BrowserWindow, Menu, app, dialog, ipcMain } from "electron";
import * as crypto from "node:crypto";
import { existsSync, renameSync } from "node:fs";
import * as path from "node:path";
import * as originalFs from "original-fs";
import { IPCService } from "./IPCService";
import { findPublicMethod, hardenWebContents, isTrustedSender, restrictFileProtocol } from "./Security";

export type SteamClient = Omit<Client, "init" | "runCallbacks">;

app.commandLine.appendSwitch("enable-logging", "file");

const logPath = path.join(getLocalGameSavePath(), "CivIdle.log");
if (existsSync(logPath)) {
   renameSync(logPath, path.join(getLocalGameSavePath(), "CivIdle-prev.log"));
}

app.commandLine.appendSwitch("log-file", logPath);
app.commandLine.appendSwitch("enable-experimental-web-platform-features");

export function getGameSavePath(): string {
   return path.join(app.getPath("appData"), "CivIdleSaves");
}

export function getLocalGameSavePath(): string {
   return path.join(app.getPath("appData"), "CivIdleLocal");
}

export const MIN_WIDTH = 1136;
export const MIN_HEIGHT = 640;

// The folder that contains the game (index.html and assets). This is the only thing the window can load
const DIST_DIR = path.resolve(__dirname, "..", "dist");

// Applies to every WebContents (the main window and anything it could create): no navigation away from
// the game, no new windows, no <webview>
app.on("web-contents-created", (_, contents) => {
   hardenWebContents(contents, DIST_DIR, app.isPackaged);
});

const createWindow = async () => {
   try {
      const steam = init();
      const mainWindow = new BrowserWindow({
         webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            devTools: !app.isPackaged,
            backgroundThrottling: false,
            // These are the defaults of the current Electron version. They are set explicitly because the
            // IPC bridge relies on them
            contextIsolation: true,
            sandbox: true,
            nodeIntegration: false,
            nodeIntegrationInWorker: false,
            nodeIntegrationInSubFrames: false,
            webviewTag: false,
         },
         minHeight: MIN_HEIGHT,
         minWidth: MIN_WIDTH,
         show: false,
         roundedCorners: false,
         backgroundColor: "#000000",
      });

      try {
         await Promise.all([
            mainWindow.webContents.session.clearCache(),
            mainWindow.webContents.session.clearAuthCache(),
            mainWindow.webContents.session.clearCodeCaches({}),
         ]);
      } catch (error) {
         console.error("Failed to clear cache:", error);
      }

      restrictFileProtocol(mainWindow.webContents.session, DIST_DIR);

      let checksum = "";

      if (app.isPackaged) {
         const archive = path.join(process.resourcesPath, "app.asar");
         if (originalFs.existsSync(archive)) {
            const content = originalFs.readFileSync(archive);
            checksum = crypto.createHash("sha256").update(new Uint8Array(content)).digest("hex");
         }
         mainWindow.loadFile(path.join(DIST_DIR, "index.html"));
      } else {
         mainWindow.loadURL("http://localhost:3000");
         mainWindow.webContents.openDevTools();
      }

      mainWindow.removeMenu();
      mainWindow.maximize();
      mainWindow.show();

      if (steam.utils.isSteamRunningOnSteamDeck()) {
         mainWindow.setFullScreen(true);
      }

      mainWindow.on("close", (e) => {
         e.preventDefault();
         dialog
            .showMessageBox({
               type: "info",
               title: "Exit CivIdle",
               message: "Are you sure you want to exit CivIdle?",
               buttons: ["Yes", "No"],
            })
            .then((result) => {
               if (result.response === 0) {
                  mainWindow.webContents.send("close");
               }
            });
      });

      const service = new IPCService(steam, mainWindow, checksum);

      ipcMain.handle("__RPCCall", (e, method: unknown, args: unknown) => {
         if (!isTrustedSender(e, mainWindow, DIST_DIR, app.isPackaged)) {
            throw new Error("IPC call rejected");
         }
         // Only the methods that IPCService defines itself, and never one that starts with "_"
         const func = findPublicMethod(service, method);
         if (!func || !Array.isArray(args)) {
            throw new Error("Unknown IPC method");
         }
         return func.apply(service, args);
      });
   } catch (error) {
      dialog.showErrorBox("Failed to Start Game", String(error));
      quit();
   }
};

if (process.platform !== "darwin") {
   Menu.setApplicationMenu(null);
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.on("ready", createWindow);

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on("window-all-closed", () => {
   quit();
});

function quit() {
   shutdown();
   app.quit();
}
