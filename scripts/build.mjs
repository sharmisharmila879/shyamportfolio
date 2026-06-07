import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import CleanCSS from "clean-css";
import { minify } from "terser";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

async function minifyCss(input, output) {
  const source = fs.readFileSync(path.join(root, input), "utf8");
  const result = new CleanCSS({ level: 2 }).minify(source);
  if (result.errors.length) throw new Error(result.errors.join("\n"));
  fs.writeFileSync(path.join(root, output), result.styles);
  console.log("CSS", output, `${(result.styles.length / 1024).toFixed(1)}kb`);
}

async function minifyJs(input, output) {
  const source = fs.readFileSync(path.join(root, input), "utf8");
  const result = await minify(source, {
    compress: { passes: 2 },
    mangle: true,
    format: { comments: false },
  });
  fs.writeFileSync(path.join(root, output), result.code);
  console.log("JS ", output, `${(result.code.length / 1024).toFixed(1)}kb`);
}

await minifyCss("css/style.css", "css/style.min.css");
await minifyCss("css/mobile.css", "css/mobile.min.css");
await minifyJs("js/script.js", "js/script.min.js");
await minifyJs("js/gsap.js", "js/gsap.min.js");
console.log("Build complete.");
