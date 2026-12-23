// Cuts the Plumps out of their flat grey background: node scripts/cutout.mjs
// (run scripts/green-fur.mjs first: the green bear in the middle of the claim page)
// All three share one pose and one 1024px frame, so the outputs stay aligned.
import sharp from "sharp";

const IN = ["plain", "cap-hoodie", "top-hat", "green-fur"];
// not an outfit: only the big picture, for the claim page
const ART_ONLY = new Set(["green-fur"]);
for (const name of IN) {
  const { data, info } = await sharp(`assets/${name}.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const at = (i) => [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
  const bg = at(5 * W + 5);
  const dist = (i) => Math.max(...at(i).map((v, c) => Math.abs(v - bg[c])));
  // flood in from the top and sides; the ink outline stops it
  const out = new Uint8Array(W * H);
  const stack = [];
  const push = (i) => { if (!out[i] && dist(i) < 20) { out[i] = 1; stack.push(i); } };
  for (let x = 0; x < W; x++) push(x);
  for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
  while (stack.length) {
    const i = stack.pop(), x = i % W;
    if (x) push(i - 1);
    if (x < W - 1) push(i + 1);
    if (i >= W) push(i - W);
    if (i < W * (H - 1)) push(i + W);
  }
  const rgba = Buffer.alloc(W * H * 4);
  const lum = (c) => (c[0] + c[1] + c[2]) / 3;
  for (let i = 0; i < W * H; i++) {
    const c = at(i), x = i % W, y = (i / W) | 0;
    let a = out[i] ? 0 : 255, col = c;
    if (a) {
      let near = false;
      for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) {
        const X = x + dx, Y = y + dy;
        if (X >= 0 && Y >= 0 && X < W && Y < H && out[Y * W + X]) { near = true; break; }
      }
      // edge pixels are grey mixed into the black outline: turn the grey into transparency
      if (near && Math.max(...c) - Math.min(...c) < 30) { a = Math.max(0, Math.min(255, Math.round(255 * (1 - lum(c) / lum(bg))))); col = [12, 10, 10]; }
    }
    rgba.set([...col, a], i * 4);
  }
  const img = sharp(rgba, { raw: { width: W, height: H, channels: 4 } });
  await img.clone().webp({ quality: 92, alphaQuality: 100 }).toFile(`public/art/${name}.webp`);
  if (ART_ONLY.has(name)) continue;
  // head only, for the outfit picker
  await img.clone().extract({ left: 190, top: 40, width: 600, height: 600 }).resize(128, 128).webp({ quality: 90 }).toFile(`public/art/${name}-head.webp`);
  // whole bear with a heavy outline that survives being drawn at 25px, for the 2,500 crowd
  const png = await img.clone().resize(116, 116).png().toBuffer();
  const ink = await sharp({ create: { width: 116, height: 116, channels: 4, background: "#1b1311" } }).composite([{ input: png, blend: "dest-in" }]).png().toBuffer();
  const ring = Array.from({ length: 16 }, (_, k) => ({ input: ink, left: Math.round(6 + 5 * Math.cos((k * Math.PI) / 8)), top: Math.round(6 + 5 * Math.sin((k * Math.PI) / 8)) }));
  await sharp({ create: { width: 128, height: 128, channels: 4, background: "#0000" } }).composite([...ring, { input: png, left: 6, top: 6 }]).webp({ quality: 90 }).toFile(`public/art/${name}-tiny.webp`);
  console.log(name, bg, (out.reduce((a, b) => a + b, 0) / (W * H)).toFixed(2));
}
await sharp("assets/plain.png").extract({ left: 190, top: 130, width: 600, height: 600 }).resize(256, 256).png().toFile("src/app/icon.png");
