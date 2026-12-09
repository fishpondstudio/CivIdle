import { init, shutdown, type Client } from "@fishpondstudio/steamworks.js";
import { BrowserWindow, Menu, app, dialog, ipcMain, shell } from "electron";
import * as crypto from "node:crypto";
import { existsSync, renameSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import * as originalFs from "original-fs";
import { IPCService, isSafeExternalUrl } from "./IPCService";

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

const AllowedIPCMethods = new Set<string>([
   "fileWrite",
   "fileWriteBytes",
   "fileWriteCompressed",
   "fileRead",
   "fileReadBytes",
   "fileDelete",
   "openUrl",
   "getSteamId",
   "getChecksum",
   "getAuthSessionTicket",
   "getAppId",
   "getBetaName",
   "openMainSaveFolder",
   "openBackupSaveFolder",
   "openLogFolder",
   "unlockAchievement",
   "quit",
   "minimize",
   "maximize",
   "restore",
   "isMaximized",
   "setSize",
   "enterFloatingMode",
   "exitFloatingMode",
   "setRichPresence",
]);

function isTrustedUrl(url: string): boolean {
   try {
      const u = new URL(url);
      if (app.isPackaged) {
         if (u.protocol !== "file:") return false;
         const distDir = path.resolve(__dirname, "..", "dist") + path.sep;
         const filePath = path.resolve(fileURLToPath(u));
         return process.platform === "win32"
            ? filePath.toLowerCase().startsWith(distDir.toLowerCase())
            : filePath.startsWith(distDir);
      }
      return u.origin === "http://localhost:3000";
   } catch {
      return false;
   }
}

export const MIN_WIDTH = 1136;
export const MIN_HEIGHT = 640;

const createWindow = async () => {
   try {
      const steam = init();
      const mainWindow = new BrowserWindow({
         webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            webSecurity: true,
            devTools: !app.isPackaged,
            backgroundThrottling: false,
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

      // Pages loaded from file:// can read any other local file by default: only allow the game's own files
      mainWindow.webContents.session.webRequest.onBeforeRequest({ urls: ["file:///*"] }, (details, callback) => {
         callback({ cancel: !isTrustedUrl(details.url) });
      });

      let checksum = "";

      if (app.isPackaged) {
         const archive = path.join(process.resourcesPath, "app.asar");
         if (originalFs.existsSync(archive)) {
            const content = originalFs.readFileSync(archive);
            checksum = crypto.createHash("sha256").update(new Uint8Array(content)).digest("hex");
         }
         mainWindow.loadFile(path.join(__dirname, "..", "dist", "index.html"));
      } else {
         mainWindow.loadURL("http://localhost:3000");
         mainWindow.webContents.openDevTools();
      }

      // Never let the game window navigate away or open new Electron windows: a remote page would get
      // access to the IPC bridge. External links are opened in the user's browser instead.
      mainWindow.webContents.setWindowOpenHandler(({ url }) => {
         if (isSafeExternalUrl(url)) {
            shell.openExternal(url);
         }
         return { action: "deny" };
      });
      mainWindow.webContents.on("will-navigate", (e, url) => {
         if (!isTrustedUrl(url)) {
            e.preventDefault();
         }
      });
      mainWindow.webContents.on("will-attach-webview", (e) => e.preventDefault());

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
         if (e.sender !== mainWindow.webContents || !isTrustedUrl(e.senderFrame?.url ?? "")) {
            throw new Error("Untrusted IPC sender");
         }
         if (typeof method !== "string" || !AllowedIPCMethods.has(method)) {
            throw new Error(`Unknown IPC method: ${String(method)}`);
         }
         const fn = (service as unknown as Record<string, unknown>)[method];
         if (typeof fn !== "function") {
            throw new Error(`Unknown IPC method: ${method}`);
         }
         return fn.apply(service, Array.isArray(args) ? args : []);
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
