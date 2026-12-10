// A strict parser for the files in shared/languages.
//
// Language files are edited by many contributors through pull requests, so they are never evaluated
// (no eval, no import). A language file may only be:
//
//    export const NAME = {
//       Key: "text",
//       ...
//    };
//
// A key may also be written as a quoted identifier ("Key": "text"), which is what JSON.stringify produces
// before the formatter runs. Anything else (expressions, template strings, function calls, comments,
// spread, computed keys...) is an error.
//
// This is used by build/Translate.js and by build/ValidateLanguages.js, which runs in CI and before every
// build, before anything imports a language file.

const IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const IDENTIFIER_START = /[A-Za-z_$]/;
const IDENTIFIER_PART = /[A-Za-z0-9_$]/;
const WHITESPACE = /\s/;
// Includes every short escape that JSON.stringify writes (\b \f \n \r \t \" \\): Translate.js has to be
// able to read back its own output
const SIMPLE_ESCAPES = { b: "\b", f: "\f", n: "\n", t: "\t", r: "\r", "\\": "\\", '"': '"', "'": "'" };

function languageVariableName(fileName) {
   return fileName.replace(/\.ts$/, "").replace(/-/g, "_").toUpperCase();
}

function parseLanguageFile(source, variableName) {
   if (typeof source !== "string") {
      throw new Error("Language file is not a string");
   }
   let pos = source.charCodeAt(0) === 0xfeff ? 1 : 0;

   function fail(message) {
      const line = source.slice(0, pos).split("\n").length;
      throw new Error(`Language file ${variableName ?? ""} line ${line}: ${message}`);
   }

   function skipWhitespace() {
      while (pos < source.length && WHITESPACE.test(source[pos])) {
         pos++;
      }
   }

   function expect(text) {
      if (!source.startsWith(text, pos)) {
         fail(`expected ${JSON.stringify(text)}`);
      }
      pos += text.length;
   }

   function readIdentifier() {
      const start = pos;
      if (!IDENTIFIER_START.test(source[pos] ?? "")) {
         fail("expected a key");
      }
      while (pos < source.length && IDENTIFIER_PART.test(source[pos])) {
         pos++;
      }
      return source.slice(start, pos);
   }

   function readString() {
      const quote = source[pos];
      if (quote !== '"' && quote !== "'") {
         fail('expected a string in "double" or \'single\' quotes');
      }
      pos++;
      let result = "";
      for (;;) {
         if (pos >= source.length) {
            fail("unterminated string");
         }
         const ch = source[pos++];
         if (ch === quote) {
            return result;
         }
         if (ch === "\n" || ch === "\r") {
            fail("line break in string");
         }
         if (ch !== "\\") {
            result += ch;
            continue;
         }
         const escape = source[pos++];
         if (Object.prototype.hasOwnProperty.call(SIMPLE_ESCAPES, escape)) {
            result += SIMPLE_ESCAPES[escape];
         } else if (escape === "u" && /^[0-9a-fA-F]{4}$/.test(source.slice(pos, pos + 4))) {
            result += String.fromCharCode(Number.parseInt(source.slice(pos, pos + 4), 16));
            pos += 4;
         } else {
            fail(`escape sequence \\${escape} is not allowed`);
         }
      }
   }

   function readKey() {
      if (source[pos] !== '"' && source[pos] !== "'") {
         return readIdentifier();
      }
      const key = readString();
      if (!IDENTIFIER.test(key)) {
         fail(`key ${JSON.stringify(key)} is not a valid identifier`);
      }
      return key;
   }

   // No prototype: a key such as "constructor" is just a key
   const result = Object.create(null);

   skipWhitespace();
   expect("export");
   skipWhitespace();
   expect("const");
   skipWhitespace();
   const name = readIdentifier();
   if (variableName !== undefined && name !== variableName) {
      fail(`expected the variable to be named ${variableName}, found ${name}`);
   }
   skipWhitespace();
   expect("=");
   skipWhitespace();
   expect("{");
   for (;;) {
      skipWhitespace();
      if (source[pos] === "}") {
         pos++;
         break;
      }
      const key = readKey();
      if (key === "__proto__") {
         fail("key __proto__ is not allowed");
      }
      if (key in result) {
         fail(`duplicate key ${key}`);
      }
      skipWhitespace();
      expect(":");
      skipWhitespace();
      result[key] = readString();
      skipWhitespace();
      if (source[pos] === ",") {
         pos++;
      } else if (source[pos] !== "}") {
         fail('expected "," or "}"');
      }
   }
   skipWhitespace();
   if (source[pos] === ";") {
      pos++;
   }
   skipWhitespace();
   if (pos !== source.length) {
      fail("unexpected content after the end of the object");
   }
   return result;
}

module.exports = { parseLanguageFile, languageVariableName };
