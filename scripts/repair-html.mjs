import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const htmlPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "index.html");
let html = fs.readFileSync(htmlPath, "utf8");

html = html.replace(/\/\s+(loading=|decoding=|data-fallback=|onerror=)/g, " $1");
html = html.replace(/assets\\/g, "assets/");

fs.writeFileSync(htmlPath, html);
console.log("Repaired malformed img tags.");
