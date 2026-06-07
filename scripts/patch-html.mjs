import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(__dirname, "..", "index.html");
let html = fs.readFileSync(htmlPath, "utf8");

html = html.replace(/assets\\/g, "assets/");

html = html.replace(
  /href="assets\/images\/photography\/PRODUCT\/IMG_2310\.JPG\s+class=/g,
  'href="assets/images/photography/PRODUCT/IMG_2310.JPG" class='
);

html = html.replace(/loading="product"/g, 'loading="lazy" decoding="async"');

html = html.replace(/\/\s+(loading=|decoding=|data-fallback=|onerror=)/g, " $1");

html = html.replace(
  /href="(assets\/[^"]+\.(jpe?g|png))"/gi,
  (full, src) => {
    if (full.includes("data-fallback-href")) return full;
    const webp = src.replace(/\.(jpe?g|png)$/i, ".webp");
    return `href="${webp}" data-fallback-href="${src}"`;
  }
);

html = html.replace(/<img\b([^>]*?)\s*\/?>/gi, (match, attrs) => {
  if (attrs.includes('id="lightboxImg"')) return `<img${attrs}>`;

  let next = attrs.trim();

  if (!/loading=/i.test(next)) {
    const eager = /hero__card-img/i.test(next);
    next += eager
      ? ' loading="eager" decoding="async"'
      : ' loading="lazy" decoding="async"';
  } else if (!/decoding=/i.test(next)) {
    next += ' decoding="async"';
  }

  const srcMatch = next.match(/\bsrc="([^"]+)"/i);
  if (srcMatch) {
    const src = srcMatch[1].replace(/\\/g, "/");
    if (/\.(jpe?g|png)$/i.test(src)) {
      const webpSrc = src.replace(/\.(jpe?g|png)$/i, ".webp");
      next = next.replace(srcMatch[0], `src="${webpSrc}"`);
      if (!/data-fallback=/i.test(next)) {
        next += ` data-fallback="${src}"`;
      }
      if (!/onerror=/i.test(next)) {
        next +=
          ' onerror="if(this.dataset.fallback){this.onerror=null;this.src=this.dataset.fallback}"';
      }
    }
  }

  return `<img ${next.trim()}>`;
});

fs.writeFileSync(htmlPath, html);
console.log("index.html patched for WebP + lazy loading.");
