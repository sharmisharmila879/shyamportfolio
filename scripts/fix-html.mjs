import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const htmlPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "index.html");
let html = fs.readFileSync(htmlPath, "utf8");

html = html.replace(/\\/g, "/");

html = html.replace(
  /href="assets\/images\/photography\/PRODUCT\/IMG_2310\.JPG\s+class=/g,
  'href="assets/images/photography/PRODUCT/IMG_2310.JPG" class='
);

html = html.replace(/loading="[^"]*"/gi, (match) => {
  if (/loading="(lazy|eager)"/i.test(match)) return match;
  return 'loading="lazy"';
});

html = html.replace(/\s*data-fallback-href="[^"]*"/gi, "");

html = html.replace(
  /href="(assets\/images\/[^"]+\.(webp|jpe?g|png))"/gi,
  (full, src) => {
    const webp = src.replace(/\.(jpe?g|png)$/i, ".webp");
    const original = src.replace(/\.webp$/i, (m, ext) => {
      if (src.endsWith(".webp")) {
        const base = src.slice(0, -5);
        if (fs.existsSync(path.join(path.dirname(htmlPath), base + ".jpg")))
          return ".jpg";
        if (fs.existsSync(path.join(path.dirname(htmlPath), base + ".jpeg")))
          return ".jpeg";
        if (fs.existsSync(path.join(path.dirname(htmlPath), base + ".png")))
          return ".png";
        return ".jpg";
      }
      return m;
    });
    const fallback =
      src.endsWith(".webp")
        ? src.replace(/\.webp$/i, ".jpg")
        : src;
    return `href="${webp.endsWith(".webp") ? webp : src.replace(/\.(jpe?g|png)$/i, ".webp")}" data-fallback-href="${src.endsWith(".webp") ? fallback : src}"`;
  }
);

html = html.replace(/<img\b([^>]*?)>/gi, (match, attrs) => {
  if (attrs.includes('id="lightboxImg"')) return `<img${attrs}>`;

  let next = attrs.replace(/\s+/g, " ").trim();
  const srcMatch = next.match(/\bsrc="([^"]+)"/i);
  if (!srcMatch) return `<img ${next}>`;

  let src = srcMatch[1];
  const webpSrc = src.replace(/\.(jpe?g|png)$/i, ".webp");
  const fallbackSrc = src.replace(/\.webp$/i, "") + (src.endsWith(".webp") ? ".jpg" : "");
  const actualFallback = src.endsWith(".webp")
    ? src.replace(/\.webp$/i, (m) => {
        const base = src.slice(0, -5);
        const root = path.dirname(htmlPath);
        if (fs.existsSync(path.join(root, base + ".png"))) return ".png";
        if (fs.existsSync(path.join(root, base + ".jpeg"))) return ".jpeg";
        return ".jpg";
      })
    : src;

  if (/\.(jpe?g|png)$/i.test(src)) {
    next = next.replace(srcMatch[0], `src="${webpSrc}"`);
  }

  next = next.replace(/\s*loading="[^"]*"/gi, "");
  next = next.replace(/\s*decoding="[^"]*"/gi, "");
  next = next.replace(/\s*data-fallback="[^"]*"/gi, "");
  next = next.replace(/\s*onerror="[^"]*"/gi, "");

  const eager = /hero__card-img/i.test(next);
  next += eager
    ? ' loading="eager" decoding="async"'
    : ' loading="lazy" decoding="async"';

  if (/\.(jpe?g|png|webp)$/i.test(src)) {
    next += ` data-fallback="${actualFallback}"`;
    next +=
      ' onerror="if(this.dataset.fallback){this.onerror=null;this.src=this.dataset.fallback}"';
  }

  return `<img ${next.trim()}>`;
});

fs.writeFileSync(htmlPath, html);
console.log("index.html cleaned and optimized.");
