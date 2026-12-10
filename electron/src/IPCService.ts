import { app, shell, type BrowserWindow } from "electron";
import { exists, outputFile, readFile, unlink } from "fs-extra";
import { rename } from "node:fs/promises";
import * as path from "node:path";
import { promisify } from "node:util";
import { deflateRaw } from "node:zlib";
import { MIN_HEIGHT, MIN_WIDTH, getGameSavePath, getLocalGameSavePath, type SteamClient } from ".";
import { openExternalUrl } from "./Security";

const BACKUP_FREQ = 1000 * 60 * 10;

// The renderer only ever reads and writes this one file. The name is never used to build a path unless it
// is exactly this value, so "../" and absolute paths cannot reach anything outside the save folder
const SAVE_FILE_NAME = "CivIdle";
const MAX_SAVE_SIZE = 256 * 1024 * 1024;
const MIN_WINDOW_SIZE = 100;
const MAX_WINDOW_SIZE = 16384;

function assertSaveFileName(name: unknown): asserts name is typeof SAVE_FILE_NAME {
   if (name !== SAVE_FILE_NAME) {
      throw new Error("Invalid file name");
   }
}

function assertString(value: unknown, maxLength: number): asserts value is string {
   if (typeof value !== "string" || value.length > maxLength) {
      throw new Error("Invalid argument");
   }
}

function toBytes(content: unknown): Uint8Array {
   let bytes: Uint8Array;
   if (content instanceof Uint8Array) {
      bytes = content;
   } else if (content instanceof ArrayBuffer) {
      bytes = new Uint8Array(content);
   } else {
      throw new Error("Invalid file content");
   }
   if (bytes.byteLength > MAX_SAVE_SIZE) {
      throw new Error("File content is too large");
   }
   return bytes;
}

function toWindowSize(value: unknown): number {
   if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new Error("Invalid window size");
   }
   return Math.min(Math.max(Math.round(value), MIN_WINDOW_SIZE), MAX_WINDOW_SIZE);
}

/**
 * Every method of this class is callable from the renderer over IPC, unless its name starts with "_"
 * (the same rule as the server's RPC, see findPublicMethod in Security.ts). TypeScript's `private` is
 * not enforced at runtime, so anything that must not be callable has to start with "_".
 */
export class IPCService {
   private _client: SteamClient;
   private _mainWindow: BrowserWindow;
   private _checksum: string;

   constructor(steam: SteamClient, mainWindow: BrowserWindow, checksum: string) {
      this._client = steam;
      this._mainWindow = mainWindow;
      this._checksum = checksum;
   }

   private _getSavePath(name: unknown, suffix = ""): string {
      assertSaveFileName(name);
      return path.join(getGameSavePath(), this.getSteamId(), `${name}${suffix}`);
   }

   public async fileWrite(name: string, content: string): Promise<void> {
      assertString(content, MAX_SAVE_SIZE);
      await outputFile(this._getSavePath(name), content);
   }

   private _counter = 0;
   private _lastWriteAt = Date.now();

   public async fileWriteBytes(name: string, content: Uint8Array): Promise<void> {
      const savePath = this._getSavePath(name);
      const bytes = toBytes(content);
      if (bytes.byteLength <= 0) return;
      const buffer = new Uint8Array(bytes);

      // To make it more reliable, we first write to a temporary file, then copy it over to the main save file
      const tempPath = this._getSavePath(name, ".tmp");
      await outputFile(tempPath, buffer);
      await rename(tempPath, savePath);

      if (Date.now() - this._lastWriteAt > BACKUP_FREQ) {
         const backup = `${name}_${(++this._counter % 10) + 1}`;
         await outputFile(path.join(getLocalGameSavePath(), this.getSteamId(), backup), buffer);
         this._lastWriteAt = Date.now();
      }
   }

   public async fileWriteCompressed(name: string, content: string): Promise<void> {
      assertSaveFileName(name);
      assertString(content, MAX_SAVE_SIZE);
      const compress = promisify(deflateRaw);
      const compressed = await compress(content);
      await this.fileWriteBytes(name, new Uint8Array(compressed));
   }

   public async fileRead(name: string): Promise<string> {
      const content = await readFile(this._getSavePath(name));
      return content.toString("utf-8");
   }

   public async fileReadBytes(name: string): Promise<Uint8Array> {
      const content = await readFile(this._getSavePath(name));
      return new Uint8Array(content);
   }

   public async fileDelete(name: string): Promise<void> {
      const filePath = this._getSavePath(name);
      if (await exists(filePath)) {
         unlink(filePath);
      }
   }

   public openUrl(url: string): void {
      // Only http:, https: and mailto: are opened, see Security.ts
      openExternalUrl(url);
   }

   public getSteamId(): string {
      return this._client.localplayer.getSteamId().steamId64.toString();
   }

   public getChecksum(): string {
      return this._checksum;
   }

   public async getAuthSessionTicket(): Promise<string> {
      return (await this._client.auth.getAuthTicketForWebApi("")).getBytes().toString("hex");
   }

   public getAppId(): number {
      return this._client.utils.getAppId();
   }

   public getBetaName(): string {
      return this._client.apps.currentBetaName() ?? "";
   }

   public openMainSaveFolder(): void {
      shell.openPath(path.join(getGameSavePath(), this.getSteamId()));
   }

   public openBackupSaveFolder(): void {
      shell.openPath(path.join(getLocalGameSavePath(), this.getSteamId()));
   }

   public openLogFolder(): void {
      shell.openPath(getLocalGameSavePath());
   }

   public unlockAchievement(key: string): boolean {
      assertString(key, 256);
      return this._client.achievement.activate(key);
   }

   public quit(): void {
      app.exit(0);
   }

   public minimize(): void {
      this._mainWindow.minimize();
   }

   public maximize(): void {
      this._mainWindow.maximize();
   }

   public restore(): void {
      this._mainWindow.restore();
   }

   public isMaximized(): boolean {
      return this._mainWindow.isMaximized();
   }

   public setSize(width: number, height: number): void {
      width = toWindowSize(width);
      height = toWindowSize(height);
      this._mainWindow.setMinimumSize(width, height);
      this._mainWindow.setContentSize(width, height);
   }

   public enterFloatingMode(): void {
      this._mainWindow.setResizable(false);
      this._mainWindow.setAlwaysOnTop(true);
   }

   public exitFloatingMode(): void {
      this._mainWindow.setResizable(true);
      this._mainWindow.setAlwaysOnTop(false);
      this._mainWindow.setMinimumSize(MIN_WIDTH, MIN_HEIGHT);
   }

   public setRichPresence(key: string, value?: string | undefined | null): void {
      assertString(key, 256);
      if (value !== undefined && value !== null) {
         assertString(value, 256);
      }
      this._client.localplayer.setRichPresence(key, value);
   }
}
