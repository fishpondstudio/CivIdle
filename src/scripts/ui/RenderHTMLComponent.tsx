import { sanitizeHTML } from "../utilities/SanitizeHTML";

// Note: the html is sanitized: only basic formatting tags (see AllowedHTMLTags) are kept
export function RenderHTML({
   html,
   className,
   style,
}: { html: string; className?: string; style?: React.CSSProperties }): React.ReactNode {
   const content = { __html: sanitizeHTML(html) };
   /* biome-ignore lint/security/noDangerouslySetInnerHtml: */
   return <div className={className} style={style} dangerouslySetInnerHTML={content}></div>;
}

export function html(
   html: string | null | undefined,
   className?: string,
   style?: React.CSSProperties,
): React.ReactNode {
   if (!html) {
      return null;
   }
   const content = { __html: sanitizeHTML(html) };
   /* biome-ignore lint/security/noDangerouslySetInnerHtml: */
   return <div className={className} style={style} dangerouslySetInnerHTML={content}></div>;
}
