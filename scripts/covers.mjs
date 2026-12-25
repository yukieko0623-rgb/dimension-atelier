import sharp from "sharp";

export const coverWidth = 512;
export const maxCoverBytes = 80_000;

export async function encodeCover(input) {
  // Resize once, then encode each quality from the same uncompressed pixels.
  const { data, info } = await sharp(input, { limitInputPixels: 64_000_000 })
    .rotate().resize({ width: coverWidth }).raw().toBuffer({ resolveWithObject: true });
  const raw = { width: info.width, height: info.height, channels: info.channels };
  let low = 1, high = 90, best;
  while (low <= high) {
    const quality = best || high < 90 ? Math.floor((low + high) / 2) : high;
    const bytes = await sharp(data, { raw }).webp({ quality, effort: 5, smartSubsample: true }).toBuffer();
    if (bytes.length <= maxCoverBytes) {
      best = bytes;
      low = quality + 1;
    } else high = quality - 1;
  }
  if (!best) throw Error("Cover exceeds 80 KB: " + input);
  return best;
}
