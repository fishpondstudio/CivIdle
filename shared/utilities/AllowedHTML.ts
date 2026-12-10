/**
 * The only HTML that is allowed in translation strings (and anything else that goes through `html()` or
 * `RenderHTML`). Language files are edited by many contributors, so this is deliberately small: text
 * formatting only, no links, no images, no styles, no event handlers.
 *
 * `src/scripts/utilities/SanitizeHTML.ts` drops everything else when a string is rendered.
 */
export const ALLOWED_HTML_TAGS: ReadonlySet<string> = new Set([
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

/**
 * `<font color="...">` is the only attribute that is allowed, and only with a plain color: a hex value
 * or a color name. No `url()`, no expressions.
 */
export function isAllowedColor(value: unknown): value is string {
   return typeof value === "string" && /^(#[0-9a-f]{3,8}|[a-z]{1,32})$/i.test(value);
}
