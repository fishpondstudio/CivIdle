import { AllowedFontColor, AllowedHTMLTags } from "../../../shared/utilities/AllowedHTML";

const cache = new Map<string, string>();
const MAX_CACHE_SIZE = 2000;
let parser: DOMParser | null = null;

function sanitizeNode(source: Node, target: Node, doc: Document): void {
   source.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
         target.appendChild(doc.createTextNode(child.textContent ?? ""));
         return;
      }
      if (child.nodeType !== Node.ELEMENT_NODE) {
         return;
      }
      const el = child as Element;
      const tag = el.localName;
      // Never keep the content of these: their text is code / css, not something to show to the player
      if (tag === "script" || tag === "style" || tag === "template" || tag === "noscript") {
         return;
      }
      if (el.namespaceURI !== "http://www.w3.org/1999/xhtml" || !AllowedHTMLTags.has(tag)) {
         // Unknown tag: drop the tag itself (and all its attributes), keep its sanitized content
         sanitizeNode(el, target, doc);
         return;
      }
      const clean = doc.createElement(tag);
      if (tag === "font") {
         const color = el.getAttribute("color");
         if (color && AllowedFontColor.test(color)) {
            clean.setAttribute("color", color.trim());
         }
      }
      sanitizeNode(el, clean, doc);
      target.appendChild(clean);
   });
}

/**
 * Translations, toasts and system messages are rendered as HTML. This keeps the handful of formatting tags
 * they use and removes everything else (scripts, event handlers, images, links, styles...), so that a bad
 * string, wherever it comes from, cannot run code.
 */
export function sanitizeHTML(html: string): string {
   // Fast path: nothing that could be markup
   if (!html.includes("<") && !html.includes("&")) {
      return html;
   }
   const cached = cache.get(html);
   if (cached !== undefined) {
      return cached;
   }
   parser ??= new DOMParser();
   // Documents created by DOMParser are inert: scripts do not run and resources are not loaded
   const doc = parser.parseFromString(`<!DOCTYPE html><body>${html}`, "text/html");
   const container = doc.createElement("div");
   sanitizeNode(doc.body, container, doc);
   const result = container.innerHTML;
   if (cache.size >= MAX_CACHE_SIZE) {
      cache.clear();
   }
   cache.set(html, result);
   return result;
}
