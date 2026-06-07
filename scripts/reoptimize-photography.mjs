import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const photographyRoot = path.join(root, "assets", "images", "photography");
const GALLERY_MAX_WIDTH = 1400;
const WEBP_QUALITY = 82;
const rasterExt = new Set([".jpg", ".jpeg", ".png", ".JPG", ".JPEG", ".PNG"]);

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

async function process(filePath) {
  const ext = path.extname(filePath);
  if (!rasterExt.has(ext) || ext.toLowerCase() === ".webp") return;

  const webpOut = filePath.replace(/\.(jpe?g|png)$/i, ".webp");
  const meta = await sharp(filePath, { failOn: "none" }).metadata();
  let pipeline = sharp(filePath, { failOn: "none" }).rotate();

  if ((meta.width || 0) > GALLERY_MAX_WIDTH) {
    pipeline = pipeline.resize({
      width: GALLERY_MAX_WIDTH,
      withoutEnlargement: true,
      fit: "inside",
    });
  }

  if (ext.toLowerCase() === ".png") {
    await pipeline
      .webp({ quality: WEBP_QUALITY, effort: 4, alphaQuality: 90 })
      .toFile(webpOut);
    return;
  }

  await pipeline.webp({ quality: WEBP_QUALITY, effort: 4 }).toFile(webpOut);

  if (ext.toLowerCase() === ".jpg" || ext.toLowerCase() === ".jpeg") {
    const tmp = filePath + ".tmp";
    await sharp(filePath, { failOn: "none" })
      .rotate()
      .resize({
        width: GALLERY_MAX_WIDTH,
        withoutEnlargement: true,
        fit: "inside",
      })
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(tmp);
    fs.renameSync(tmp, filePath);
  }
}

const files = walk(photographyRoot);
for (const file of files) {
  try {
    await process(file);
    console.log("OK", path.relative(root, file));
  } catch (err) {
    console.warn("Skip", path.relative(root, file), err.message);
  }
}

console.log(`Re-optimized ${files.length} photography files with EXIF rotation.`);
