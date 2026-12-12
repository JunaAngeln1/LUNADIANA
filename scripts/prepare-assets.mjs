import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
await mkdir("public/assets", { recursive: true });
const root = "https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/";
async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status}: ${url}`);
  return Buffer.from(await response.arrayBuffer());
}
const color = await download(root + "lroc_color_poles_4k.tif");
await sharp(color)
  .webp({ quality: 92 })
  .toFile("public/assets/moon-color.webp");
const height = await download(root + "ldem_3_8bit.jpg");
await writeFile("public/assets/moon-height.jpg", height);
const photograph = await download(
  "https://upload.wikimedia.org/wikipedia/commons/e/e1/FullMoon2010.jpg",
);
await sharp(photograph)
  .resize(1600)
  .webp({ quality: 91 })
  .toFile("public/assets/full-moon.webp");
console.log("Textura NASA 4K, relieve LOLA y fotografía lunar optimizados.");
