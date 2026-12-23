// Makes the green fur trait from the cap-and-hoodie art: node scripts/green-fur.mjs
// Every pink pixel (fur, ears, blush) gets a green hue with its lightness kept, so the
// shading and the ink stay. The nose and the cream drawstrings keep their colours.
import sharp from "sharp";

const { data, info } = await sharp("assets/cap-hoodie.png").removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
// the nose: everything inside its ink outline, filled from its middle
const nose = new Uint8Array(W * H);
{
  const lum = (i) => (data[i * 3] + data[i * 3 + 1] + data[i * 3 + 2]) / 3;
  const stack = [470 * W + 625];
  nose[stack[0]] = 1;
  while (stack.length) {
    const i = stack.pop();
    for (const j of [i - 1, i + 1, i - W, i + W]) if (!nose[j] && lum(j) > 70) { nose[j] = 1; stack.push(j); }
  }
}

function toHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function toRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [r, g, b].map((v) => Math.round((v + m) * 255));
}

const out = Buffer.from(data);
let n = 0;
for (let i = 0; i < W * H; i++) {
  if (nose[i] || i > 700 * W) continue; // the fur ends at the neck; below it only drawstrings
  const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
  const [h, s, l] = toHsl(r, g, b);
  const off = h > 180 ? h - 360 : h; // pink sits just under 0°, the peach blush just over
  if (s < 0.12 || off < -40 || off > 32 || l < 0.12) continue;
  // pink -> a fresh green; the blush lands a touch more lime, like the pink did warmer
  const hue = 118 - off * 0.6;
  out.set(toRgb(hue, Math.min(1, s * 1.5 + 0.1), l * 0.84), i * 3);
  n++;
}
await sharp(out, { raw: { width: W, height: H, channels: 3 } }).png().toFile("assets/green-fur.png");
console.log("recolored", (n / (W * H)).toFixed(3));
