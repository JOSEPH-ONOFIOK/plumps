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

  ctx.fillStyle = "#ffc93c";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#ffd96b";
  const cx = 860, cy = 420;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 1500, cy + Math.sin(a) * 1500);
    ctx.lineTo(cx + Math.cos(a + Math.PI / 12) * 1500, cy + Math.sin(a + Math.PI / 12) * 1500);
    ctx.fill();
  }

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
    ctx.fillStyle = ctx.strokeStyle = "#1b1311";
    ctx.lineWidth = 16;
    ctx.strokeText(text, x + 5, y + 8);
    ctx.strokeText(text, x, y);
    ctx.fillStyle = "#f59db2";
    ctx.fillText(text, x, y);
  };
  fatText("PLUMPS", 56, 180, 140, 470);
  ctx.fillStyle = "#1b1311";
  fit(`@${handle}`, 52, 450, body, 800);
  ctx.fillText(`@${handle}`, 56, 400);
  ctx.font = `600 32px ${body}`;
  ctx.fillText("is on the list. Do not wake.", 56, 446);
  ctx.font = `800 32px ${body}`;
  ctx.fillText(`${site.mintPrice} mint. ${supplyText} supply.`, 56, 610);

  const a = document.createElement("a");
  a.href = c.toDataURL("image/png");
  a.download = `plumps-${handle}.png`;
  a.click();
}
