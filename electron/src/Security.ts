import { shell, type BrowserWindow, type IpcMainInvokeEvent, type Session, type WebContents } from "electron";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const DEV_SERVER_ORIGIN = "http://localhost:3000";

/**
 * Only these schemes are ever handed to the operating system. Anything else (file:, smb:, ms-msdt:,
 * custom protocol handlers...) can start programs or leak credentials.
 */
const EXTERNAL_URL_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

export function isSafeExternalUrl(url: unknown): url is string {
   if (typeof url !== "string" || url.length > 8192) {
      return false;
   }
   try {
      return EXTERNAL_URL_PROTOCOLS.has(new URL(url).protocol);
   } catch (error) {
      return false;
   }
}

export function openExternalUrl(url: unknown): void {
   if (isSafeExternalUrl(url)) {
      shell.openExternal(url);
   }
}

function normalizePath(p: string): string {
   const resolved = path.resolve(p);
   return process.platform === "win32" ? resolved.toLowerCase() : resolved;
}

function fileUrlToPath(url: string): string | null {
   try {
      const parsed = new URL(url);
      if (parsed.protocol !== "file:") {
         return null;
      }
      return normalizePath(fileURLToPath(parsed));
   } catch (error) {
      return null;
   }
}

/**
 * Whether a file:// URL points inside the folder that contains the game (dist)
 */
export function isFileUrlInside(url: string, dir: string): boolean {
   const filePath = fileUrlToPath(url);
   if (!filePath) {
      return false;
   }
   const root = normalizePath(dir);
   return filePath === root || filePath.startsWith(root + path.sep);
}

/**
 * Whether the URL is the game's own page: dist/index.html when packaged, the Vite dev server otherwise
 */
export function isAppUrl(url: string, distDir: string, isPackaged: boolean): boolean {
   if (isPackaged) {
      return fileUrlToPath(url) === normalizePath(path.join(distDir, "index.html"));
   }
   try {
      return new URL(url).origin === DEV_SERVER_ORIGIN;
   } catch (error) {
      return false;
   }
}

/**
 * An IPC call is only accepted from the top frame of the main window, and only while that frame shows the
 * game's own page. Iframes (e.g. the Wikipedia panel) and any page the window might have been navigated to
 * are rejected.
 */
export function isTrustedSender(
   event: IpcMainInvokeEvent,
   mainWindow: BrowserWindow,
   distDir: string,
   isPackaged: boolean,
): boolean {
   if (mainWindow.isDestroyed()) {
      return false;
   }
   const contents = mainWindow.webContents;
   if (event.sender !== contents) {
      return false;
   }
   const frame = event.senderFrame;
   if (!frame || frame !== contents.mainFrame) {
      return false;
   }
   return isAppUrl(frame.url, distDir, isPackaged);
}

/**
 * Looks up a method that the renderer is allowed to call on a service. A method is callable when the
 * service's class (or a base class) defines it and its name does not start with "_". Everything inherited
 * from Object.prototype (valueOf, hasOwnProperty, toString...), the constructor, fields and accessors are
 * never callable.
 */
export function findPublicMethod(service: object, method: unknown): ((...params: unknown[]) => unknown) | null {
   if (typeof method !== "string" || method === "constructor" || method.startsWith("_")) {
      return null;
   }
   let proto: object | null = Object.getPrototypeOf(service);
   while (proto !== null && proto !== Object.prototype) {
      const descriptor = Object.getOwnPropertyDescriptor(proto, method);
      if (descriptor) {
         return typeof descriptor.value === "function" ? descriptor.value : null;
      }
      proto = Object.getPrototypeOf(proto);
   }
   return null;
}

/**
 * Navigation limits for a WebContents: the window can never leave the game's page, new windows are never
 * created (web links go to the system browser instead) and <webview> cannot be attached.
 */
export function hardenWebContents(contents: WebContents, distDir: string, isPackaged: boolean): void {
   contents.on("will-navigate", (event, url) => {
      if (!isAppUrl(url, distDir, isPackaged)) {
         event.preventDefault();
      }
   });
   contents.setWindowOpenHandler(({ url }) => {
      openExternalUrl(url);
      return { action: "deny" };
   });
   contents.on("will-attach-webview", (event) => {
      event.preventDefault();
   });
}

/**
 * A page loaded from file:// can otherwise fetch any other local file. Only the game's own folder is
 * readable.
 */
export function restrictFileProtocol(session: Session, distDir: string): void {
   session.webRequest.onBeforeRequest({ urls: ["file://*/*"] }, (details, callback) => {
      callback({ cancel: !isFileUrlInside(details.url, distDir) });
   });
}
