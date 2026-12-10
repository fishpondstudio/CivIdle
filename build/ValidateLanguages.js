// Read-only check of the files in shared/languages: each of them must be data only
// (`export const NAME = { Key: "text", ... };`), see LanguageFile.js.
//
// Language files are TypeScript modules that tests and the game import, so anything else in them would be
// executed. This script never imports or evaluates them and has no dependencies, so it can (and has to) run
// before the tests and before the bundler: in CI, in the release workflow and in `pnpm run build`.

const { readFileSync, readdirSync } = require("fs");
const { join } = require("path");
const { parseLanguageFile, languageVariableName } = require("./LanguageFile");

const LANGUAGE_DIR = join(__dirname, "..", "shared", "languages");

const files = readdirSync(LANGUAGE_DIR, { withFileTypes: true });
const errors = [];
let count = 0;

for (const file of files) {
   // Only language files (and the two known config files) are allowed in this folder: any other script
   // here could be imported by mistake
   if (file.isDirectory() || !file.name.endsWith(".ts")) {
      if (file.name !== "README.md" && file.name !== "biome.json") {
         errors.push(`${file.name}: unexpected file in shared/languages`);
      }
      continue;
   }
   try {
      const source = readFileSync(join(LANGUAGE_DIR, file.name), { encoding: "utf8" });
      const language = parseLanguageFile(source, languageVariableName(file.name));
      if (Object.keys(language).length === 0) {
         throw new Error("no translations found");
      }
      count++;
   } catch (error) {
      errors.push(`${file.name}: ${error.message}`);
   }
}

if (count === 0) {
   errors.push("No language files found");
}

if (errors.length > 0) {
   console.error("Language files failed validation:");
   for (const error of errors) {
      console.error(`  ${error}`);
   }
   process.exit(1);
}

console.log(`${count} language files are valid`);
