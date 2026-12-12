import sharp from "sharp";

// The supplied JPEG contains a baked-in checkerboard, not transparency.
// Crop around its lunar disk and mask just inside its edge to avoid a white fringe.
const source = "public/assets/Luna-nueva.jpg";
const { width, height } = await sharp(source).metadata();
if (width !== 2500 || height !== 2500) {
  throw new Error("El recorte está calibrado para Luna-nueva.jpg de 2500 × 2500.");
}
const size = 2204;
const alpha = Buffer.alloc(size * size);
for (let y = 0; y < size; y++) {
  for (let x = 0; x < size; x++) {
    const distance = Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2);
    alpha[y * size + x] = Math.round(Math.max(0, Math.min(1, (1097 - distance) / 1.5)) * 255);
  }
}
const cropped = await sharp(source)
  .extract({ left: 162, top: 145, width: size, height: size })
  .removeAlpha()
  .raw()
  .toBuffer();
await sharp(cropped, { raw: { width: size, height: size, channels: 3 } })
  .joinChannel(alpha, { raw: { width: size, height: size, channels: 1 } })
  .webp({ quality: 96, alphaQuality: 100, effort: 6 })
  .toFile("public/assets/luna-nueva.webp");
console.log("Luna personalizada: 2204 × 2204, fondo transparente, original conservado.");
