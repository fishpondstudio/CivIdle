const { readFileSync, readdirSync, writeFileSync } = require("fs");
const { execSync } = require("child_process");
const { resolve, join } = require("path");

/**
 * Language files are edited by many contributors: never `eval` them. A language file must only contain
 * `Key: "text",` entries, anything else is rejected.
 */
function parseLanguageFile(filePath, variableName) {
   const content = readFileSync(filePath, { encoding: "utf8" }).replace(/\r\n/g, "\n");
   const header = `export const ${variableName} = {\n`;
   if (!content.startsWith(header)) {
      throw new Error(`${filePath}: should start with \`export const ${variableName} = {\``);
   }
   const entry = /[ \t]*([A-Za-z_$][\w$]*):\s*("(?:[^"\\\n]|\\.)*"),[ \t]*\n/y;
   const result = {};
   let index = header.length;
   while (true) {
      entry.lastIndex = index;
      const match = entry.exec(content);
      if (!match) {
         break;
      }
      result[match[1]] = JSON.parse(match[2]);
      index = entry.lastIndex;
   }
   if (content.slice(index).trim() !== "};") {
      const line = content.slice(0, index).split("\n").length;
      throw new Error(`${filePath}:${line}: only \`Key: "text",\` entries are allowed in a language file`);
   }
   return result;
}

console.log("🟡 Remove Unused English Translation");
const EN_FILE_PATH = "./shared/languages/en.ts";
let en = parseLanguageFile(EN_FILE_PATH, "EN");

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

readdirSync("./shared/languages").forEach((fileName) => {
   if (!fileName.endsWith(".ts") || fileName.startsWith("en.ts")) {
      return;
   }
   const variableName = fileName.replace(".ts", "").replace("-", "_").toUpperCase();
   const filePath = `shared/languages/${fileName}`;
   const language = parseLanguageFile(filePath, variableName);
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
