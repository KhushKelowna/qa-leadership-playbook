import { copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { markdownForms } from "../src/lib/forms.ts";
import { pages } from "../src/lib/pages.ts";
import { loadPlaybook } from "./load.ts";

const book = loadPlaybook();
rmSync("site", { recursive: true, force: true });
mkdirSync("site/forms", { recursive: true });
for (const [name, html] of Object.entries(pages(book))) writeFileSync(join("site", name), html);
for (const [name, markdown] of Object.entries(markdownForms(book))) writeFileSync(join("site/forms", name), markdown);
for (const name of readdirSync("web")) copyFileSync(join("web", name), join("site", name));

const font = dirname(createRequire(import.meta.url).resolve("@fontsource-variable/atkinson-hyperlegible-next/package.json"));
copyFileSync(join(font, "files/atkinson-hyperlegible-next-latin-wght-normal.woff2"), "site/atkinson.woff2");
copyFileSync(join(font, "LICENSE"), "site/atkinson-license.txt");
console.log("Built site/");
