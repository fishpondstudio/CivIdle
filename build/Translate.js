const { readFileSync, readdirSync, writeFileSync } = require("fs");
const { execSync } = require("child_process");
const { resolve, join } = require("path");
const { parseLanguageFile, languageVariableName } = require("./LanguageFile");

console.log("🟡 Remove Unused English Translation");
const EN_FILE_PATH = "./shared/languages/en.ts";
// Note: language files are never evaluated, they are parsed as data (see LanguageFile.js)
let en = parseLanguageFile(readFileSync(EN_FILE_PATH, { encoding: "utf8" }), "EN");

// Every other language is parsed here, before anything is written: if one of them is invalid, the script
// stops without having changed any file
const languages = readdirSync("./shared/languages")
   .filter((fileName) => fileName.endsWith(".ts") && !fileName.startsWith("en.ts"))
   .map((fileName) => {
      const variableName = languageVariableName(fileName);
      const filePath = `shared/languages/${fileName}`;
      const language = parseLanguageFile(readFileSync(filePath, { encoding: "utf8" }), variableName);
      return { variableName, filePath, language };
   });

const sourceFiles = getAllFiles(join(__dirname, "../", "shared"))
   .concat(getAllFiles(join(__dirname, "../", "src", "scripts")))
   .filter(
      (f) => (f.endsWith(".ts") || f.endsWith(".tsx")) && !f.endsWith(".d.ts") && !f.includes("/languages/"),
   )
   .map((f) => readFileSync(f, { encoding: "utf8" }))
   .join()
   .replace(/\s+/g, "");

Object.keys(en).forEach((key) => {
   if (!sourceFiles.includes(`L.${key}`)) {
      console.log(`Translation not used: ${key}`);
      delete en[key];
   }
});
en = Object.fromEntries(Object.entries(en).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(EN_FILE_PATH, `export const EN = ${JSON.stringify(en)};`);

console.log("🟡 Adjust Other Translation Based On English");

function getAllFiles(dir) {
   const paths = readdirSync(dir, { withFileTypes: true });
   const files = paths.map((dirent) => {
      const res = resolve(dir, dirent.name);
      return dirent.isDirectory() ? getAllFiles(res) : res;
   });
   return files.flat();
}

languages.forEach(({ variableName, filePath, language }) => {
   const translated = {};
   const untranslated = {};
   Object.keys(en).forEach((k) => {
      if (language[k] && language[k] !== en[k]) {
         translated[k] = language[k];
      } else {
         untranslated[k] = en[k];
      }
   });
   const result = Object.assign(translated, untranslated);
   writeFileSync(filePath, `export const ${variableName} = ${JSON.stringify(result)};`);
});

console.log("🟡 Format Translation Files");

execSync("npx @biomejs/biome format --config-path=shared/languages/ --write shared/languages/", {
   encoding: "utf8",
});

console.log("🟢 Translation has successfully updated");
