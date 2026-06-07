import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const imagesRoot = path.join(root, "assets", "images");

const HERO_MOBILE_WIDTH = 900;
const HERO_DESKTOP_WIDTH = 1920;
const GALLERY_MAX_WIDTH = 1400;
const WEBP_QUALITY = 82;
const HERO_WEBP_QUALITY = 78;

const rasterExt = new Set([".jpg", ".jpeg", ".png", ".JPG", ".JPEG", ".PNG"]);

async function optimizeRaster(filePath) {
  const ext = path.extname(filePath);
  if (!rasterExt.has(ext)) return;

  const rel = path.relative(imagesRoot, filePath);
  const isHeroBg =
    rel.startsWith("hero" + path.sep) &&
    !rel.includes("cards") &&
    ext.toLowerCase() !== ".png";
  const isHeroCard = rel.includes(path.join("hero", "cards"));
  const isProfile = rel.includes("profile");

  const webpOut = filePath.replace(/\.(jpe?g|png)$/i, ".webp");
  const image = sharp(filePath, { failOn: "none" });
  const meta = await image.metadata();

  let pipeline = sharp(filePath, { failOn: "none" }).rotate();

  if (isHeroBg) {
    pipeline = pipeline.resize({
      width: HERO_DESKTOP_WIDTH,
      withoutEnlargement: true,
      fit: "inside",
    });
    await pipeline
      .webp({ quality: HERO_WEBP_QUALITY, effort: 4 })
      .toFile(webpOut);

    const mobileOut = webpOut.replace(/\.webp$/i, "-mobile.webp");
    await sharp(filePath, { failOn: "none" })
      .rotate()
      .resize({
        width: HERO_MOBILE_WIDTH,
        withoutEnlargement: true,
        fit: "inside",
      })
      .webp({ quality: HERO_WEBP_QUALITY, effort: 4 })
      .toFile(mobileOut);

    if (ext.toLowerCase() === ".jpg" || ext.toLowerCase() === ".jpeg") {
      const jpgOut = filePath;
      await sharp(filePath, { failOn: "none" })
        .rotate()
        .resize({
          width: HERO_DESKTOP_WIDTH,
          withoutEnlargement: true,
          fit: "inside",
        })
        .jpeg({ quality: 82, mozjpeg: true })
        .toFile(jpgOut + ".tmp");
      fs.renameSync(jpgOut + ".tmp", jpgOut);
    }
    return;
  }

  const maxWidth = isHeroCard ? 480 : isProfile ? 800 : GALLERY_MAX_WIDTH;
  if ((meta.width || 0) > maxWidth) {
    pipeline = pipeline.resize({
      width: maxWidth,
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
        width: maxWidth,
        withoutEnlargement: true,
        fit: "inside",
      })
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(tmp);
    fs.renameSync(tmp, filePath);
  }
}

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

async function main() {
  const files = walk(imagesRoot);
  let count = 0;
  for (const file of files) {
    try {
      await optimizeRaster(file);
      count++;
      console.log("OK", path.relative(root, file));
    } catch (err) {
      console.warn("Skip", path.relative(root, file), err.message);
    }
  }
  console.log(`Optimized ${count} raster assets.`);
}

main();
