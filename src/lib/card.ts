"use client";

import { site, supplyText, type OutfitId } from "./site";

// Draws someone's 1200×675 Plumps card and downloads it
export async function downloadCard(handle: string, outfit: OutfitId) {
  const W = 1200, H = 675;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  await document.fonts.ready;
  const css = getComputedStyle(document.documentElement);
  const fat = css.getPropertyValue("--font-fat").trim() || "sans-serif";
  const body = css.getPropertyValue("--font-text").trim() || "sans-serif";

  ctx.fillStyle = "#050a07";
  ctx.fillRect(0, 0, W, H);
  // chart grid
  ctx.strokeStyle = "rgba(204,255,0,0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); ctx.stroke(); }
  // the moon behind him
  const cx = 860, cy = 330;
  const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, 380);
  halo.addColorStop(0, "rgba(204,255,0,0.55)");
  halo.addColorStop(0.55, "rgba(0,200,5,0.2)");
  halo.addColorStop(1, "rgba(0,200,5,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);
  // a price line that only goes up
  ctx.beginPath();
  ctx.moveTo(0, 668);
  [[140, 652], [230, 662], [340, 638], [440, 646], [540, 540], [620, 560], [720, 420], [800, 440], [920, 290], [1000, 310], [1200, 150]].forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.strokeStyle = "#ccff00";
  ctx.lineWidth = 4;
  ctx.shadowColor = "#ccff00";
  ctx.shadowBlur = 18;
  ctx.stroke();
  ctx.shadowBlur = 0;

  const bear = new Image();
  bear.src = `/art/${outfit}.webp`;
  await bear.decode();
  ctx.drawImage(bear, 510, -5, 680, 680);

  const fit = (text: string, size: number, max: number, font: string, weight = 400) => {
    do ctx.font = `${weight} ${size}px ${font}`;
    while (ctx.measureText(text).width > max && (size -= 2) > 20);
  };
  ctx.lineJoin = "round";
  const fatText = (text: string, x: number, y: number, size: number, max: number) => {
    fit(text, size, max, fat);
    ctx.fillStyle = ctx.strokeStyle = "#0b120c";
    ctx.lineWidth = 16;
    ctx.strokeText(text, x + 5, y + 8);
    ctx.strokeText(text, x, y);
    ctx.fillStyle = "#ccff00";
    ctx.fillText(text, x, y);
  };
  fatText("PLUMPS", 56, 180, 140, 470);
  ctx.fillStyle = "#ffffff";
  fit(`@${handle}`, 52, 450, body, 800);
  ctx.fillText(`@${handle}`, 56, 400);
  ctx.font = `600 32px ${body}`;
  ctx.fillText("wants a Plump. Do not wake.", 56, 446);
  ctx.fillStyle = "#ccff00";
  ctx.font = `800 32px ${body}`;
  ctx.fillText(`${site.mintPrice} mint. ${supplyText} supply.`, 56, 610);

  const a = document.createElement("a");
  a.href = c.toDataURL("image/png");
  a.download = `plumps-${handle}.png`;
  a.click();
}
