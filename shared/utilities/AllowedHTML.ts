/**
 * The only HTML tags that are allowed in strings rendered as HTML (translations, toasts, system messages).
 * Everything else is rendered as text. No attributes are allowed, except `color` on `<font>`.
 */
export const AllowedHTMLTags: ReadonlySet<string> = new Set([
   "b",
   "i",
   "u",
   "em",
   "strong",
   "small",
   "br",
   "p",
   "ul",
   "ol",
   "li",
   "code",
   "font",
]);

export const AllowedFontColor = /^\s*(#[0-9a-f]{3,8}|[a-z]{1,32})\s*$/i;
