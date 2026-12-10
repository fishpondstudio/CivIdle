import { sanitizeHTML } from "../utilities/SanitizeHTML";

// Note: the HTML is never inserted into the page as a string. It is converted to React elements from a
// small allow list of formatting tags, see SanitizeHTML.ts

export function RenderHTML({
   html,
   className,
   style,
}: { html: string; className?: string; style?: React.CSSProperties }): React.ReactNode {
   return (
      <div className={className} style={style}>
         {sanitizeHTML(html)}
      </div>
   );
}

export function html(
   html: string | null | undefined,
   className?: string,
   style?: React.CSSProperties,
): React.ReactNode {
   if (!html) {
      return null;
   }
   return (
      <div className={className} style={style}>
         {sanitizeHTML(html)}
      </div>
   );
}
