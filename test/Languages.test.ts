import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { assert, test } from "vitest";
import { AllowedFontColor, AllowedHTMLTags } from "../shared/utilities/AllowedHTML";

// Translation files are edited by many contributors and their strings are rendered as HTML in the game.
// These tests make sure a language file only contains plain string entries (no code), and that the strings
// only use the handful of formatting tags the game allows.

const LANGUAGE_DIR = join(__dirname, "..", "shared", "languages");
const Header = /^export const [A-Z_]+ = \{\n/;
const Entry = /[ \t]*([A-Za-z_$][\w$]*):\s*("(?:[^"\\\n]|\\.)*"),[ \t]*\n/y;
const Footer = "};\n";

// These are rendered as plain text, never as HTML
const PlainTextKeys = new Set(["TranslatorCredit"]);

function parseLanguageFile(content: string): Record<string, string> {
   const header = Header.exec(content);
   assert.isNotNull(header, "File should start with `export const XX = {`");
   const result: Record<string, string> = {};
   let index = header![0].length;
   while (true) {
      Entry.lastIndex = index;
      const match = Entry.exec(content);
      if (!match) {
         break;
      }
      result[match[1]] = JSON.parse(match[2]);
      index = Entry.lastIndex;
   }
   const line = content.slice(0, index).split("\n").length;
   assert.equal(
      content.slice(index),
      Footer,
      `Line ${line}: only \`Key: "text",\` entries are allowed in a language file`,
   );
   return result;
}

function findDisallowedHTML(value: string): string | null {
   // Like an HTML parser, `<` only starts a tag when directly followed by a letter, `/`, `!` or `?`
   const tag = /<(?:(\/)([^\s<>/]*)|([a-zA-Z!?][^\s<>/]*))([^<>]*)>?/g;
   let match: RegExpExecArray | null = tag.exec(value);
   while (match) {
      const raw = match[0];
      const closing = match[1] === "/";
      const name = (closing ? match[2] : match[3]).toLowerCase();
      const attributes = match[4].replace(/\/\s*$/, "").trim();
      if (!raw.endsWith(">") || !AllowedHTMLTags.has(name)) {
         return raw;
      }
      if (attributes !== "") {
         const color = /^color\s*=\s*["']?([^"']*)["']?$/i.exec(attributes);
         if (closing || name !== "font" || !color || !AllowedFontColor.test(color[1])) {
            return raw;
         }
      }
      match = tag.exec(value);
   }
   return null;
}

const files = readdirSync(LANGUAGE_DIR).filter((f) => f.endsWith(".ts"));

test("language files exist", () => {
   assert.isAbove(files.length, 0);
});

for (const file of files) {
   test(`${file} only contains plain text entries with allowed HTML tags`, () => {
      const content = readFileSync(join(LANGUAGE_DIR, file), { encoding: "utf8" }).replace(/\r\n/g, "\n");
      const language = parseLanguageFile(content);
      assert.isAbove(Object.keys(language).length, 0);
      for (const [key, value] of Object.entries(language)) {
         if (PlainTextKeys.has(key)) {
            continue;
         }
         const disallowed = findDisallowedHTML(value);
         assert.isNull(
            disallowed,
            `${key}: "${disallowed}" is not allowed. Allowed tags: ${Array.from(AllowedHTMLTags).join(", ")}`,
         );
      }
   });
}

test("findDisallowedHTML", () => {
   assert.isNull(findDisallowedHTML("plain a < b and c > d, 1 <2"));
   assert.isNull(findDisallowedHTML("<b>bold</b><br><br /><ul><li>a</li></ul><font color= #ff0000>x</font>"));
   assert.isNotNull(findDisallowedHTML("<img src=x onerror=alert(1)>"));
   assert.isNotNull(findDisallowedHTML("<b onclick=alert(1)>x</b>"));
   assert.isNotNull(findDisallowedHTML("<script>alert(1)</script>"));
   assert.isNotNull(findDisallowedHTML("<style>b { color: red }</style>"));
   assert.isNotNull(findDisallowedHTML("<a href='javascript:alert(1)'>x</a>"));
   assert.isNotNull(findDisallowedHTML("<font color=red size=7>x</font>"));
   assert.isNotNull(findDisallowedHTML("<svg/onload=alert(1)>"));
   assert.isNotNull(findDisallowedHTML("<img src=x onerror=alert(1)"));
});
