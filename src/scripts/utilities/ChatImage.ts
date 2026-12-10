const CHAT_IMAGE_HOSTS: ReadonlySet<string> = new Set([
   "i.imgur.com",
   "i.gyazo.com",
   "files.catbox.moe",
   "i.ibb.co",
   "gcdnb.pbrd.co",
   "i.postimg.cc",
]);

/**
 * Whether a chat message is a link to an image on one of the allowed image hosts.
 *
 * The message is parsed as a URL instead of being checked with startsWith / endsWith: the extension has to
 * be on the path (not in a query string or hash, e.g. "x.html?.png"), the host has to match exactly and the
 * message has to be the URL in its canonical form, so what is checked is exactly what is loaded and opened.
 */
export function isWhitelistedChatImage(message: unknown, allowGif: boolean): message is string {
   if (typeof message !== "string" || message.length > 2048) {
      return false;
   }
   let url: URL;
   try {
      url = new URL(message);
   } catch (error) {
      return false;
   }
   if (url.protocol !== "https:" || !CHAT_IMAGE_HOSTS.has(url.hostname)) {
      return false;
   }
   if (url.username || url.password || url.port) {
      return false;
   }
   if (url.search || url.hash || message.includes("?") || message.includes("#")) {
      return false;
   }
   if (url.href !== message) {
      return false;
   }
   const path = url.pathname;
   return (
      path.endsWith(".jpg") ||
      path.endsWith(".png") ||
      path.endsWith(".jpeg") ||
      (allowGif && path.endsWith(".gif"))
   );
}
