import { createElement, type ReactNode } from "react";
import { ALLOWED_HTML_TAGS, isAllowedColor } from "../../../shared/utilities/AllowedHTML";

const XHTML_NAMESPACE = "http://www.w3.org/1999/xhtml";

/**
 * The content of these elements is not text that a player should ever see (CSS, scripts, form controls,
 * embedded documents), so they are removed together with their content. Every other element that is not
 * allowed is removed but its text is kept.
 */
const DROP_WITH_CONTENT: ReadonlySet<string> = new Set([
   "script",
   "style",
   "template",
   "noscript",
   "iframe",
   "frame",
   "frameset",
   "object",
   "embed",
   "applet",
   "textarea",
   "select",
   "title",
   "head",
   "xmp",
   "noembed",
   "noframes",
   "plaintext",
]);

const MAX_CACHE_SIZE = 4096;
const cache = new Map<string, ReactNode>();

/**
 * Converts an HTML string into React nodes that only contain the tags listed in `AllowedHTML.ts`.
 *
 * The string is parsed into an inert `<template>` (nothing in it loads or runs), and the result is rebuilt
 * as React elements from an allow list. The HTML string itself is never inserted into the page, so there
 * is no `dangerouslySetInnerHTML` and no second parse that could disagree with the first one. Everything
 * that is not an allowed element becomes plain text or is dropped; the only attribute that survives is
 * `<font color>` with a plain color.
 */
export function sanitizeHTML(html: string): ReactNode {
   if (typeof html !== "string") {
      return null;
   }
   // Fast path: no markup and no entities, which is the case for most strings
   if (!html.includes("<") && !html.includes("&")) {
      return html;
   }
   const cached = cache.get(html);
   if (cached !== undefined) {
      return cached;
   }
   const template = document.createElement("template");
   template.innerHTML = html;
   const result = convertChildren(template.content);
   if (cache.size >= MAX_CACHE_SIZE) {
      cache.clear();
   }
   cache.set(html, result);
   return result;
}

function convertChildren(parent: Node): ReactNode[] {
   const result: ReactNode[] = [];
   parent.childNodes.forEach((child) => {
      const converted = convertNode(child, result.length);
      if (Array.isArray(converted)) {
         for (const node of converted) {
            result.push(node);
         }
      } else if (converted !== null) {
         result.push(converted);
      }
   });
   return result;
}

function convertNode(node: Node, key: number): ReactNode | ReactNode[] {
   if (node.nodeType === Node.TEXT_NODE) {
      return node.nodeValue;
   }
   // Comments, processing instructions, doctypes
   if (node.nodeType !== Node.ELEMENT_NODE) {
      return null;
   }
   const element = node as Element;
   // SVG and MathML are dropped completely
   if (element.namespaceURI !== XHTML_NAMESPACE) {
      return null;
   }
   const tag = element.localName;
   if (DROP_WITH_CONTENT.has(tag)) {
      return null;
   }
   if (!ALLOWED_HTML_TAGS.has(tag)) {
      // Not allowed: the element itself is dropped, its (sanitized) content is kept
      return rekey(convertChildren(element), key);
   }
   if (tag === "br") {
      return createElement("br", { key });
   }
   const props: { key: number; color?: string } = { key };
   if (tag === "font") {
      const color = element.getAttribute("color")?.trim();
      if (isAllowedColor(color)) {
         props.color = color;
      }
   }
   return createElement(tag, props, ...convertChildren(element));
}

/**
 * Children of a dropped element are lifted into the parent's list, so their keys have to be made unique
 * in that list.
 */
function rekey(nodes: ReactNode[], key: number): ReactNode[] {
   return nodes.map((node, i) => {
      if (typeof node === "object" && node !== null && "type" in node) {
         return createElement(node.type, { ...node.props, key: `${key}.${i}` });
      }
      return node;
   });
}
