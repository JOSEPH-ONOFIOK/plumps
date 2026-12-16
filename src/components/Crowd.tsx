"use client";

import { useEffect, useRef } from "react";
import { outfits, site, supplyText } from "@/lib/site";

// A fixed shuffle, so the crowd looks the same on every visit
function pick(i: number) {
  let h = Math.imul(i + 1, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) % 3;
}

// The whole supply, one head each. Move over them and they bob up.
export default function Crowd() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = site.supply;
    const lift = new Float32Array(N);
    const kind = Uint8Array.from({ length: N }, (_, i) => pick(i));
    let heads: HTMLImageElement[] = [];
    let sprites: HTMLCanvasElement[] = [];
    let cols = 0, back = 0, cw = 0, rh = 0, size = 0, top = 0, dpr = 1, raf = 0, dead = false;
    let mx = -1e4, my = -1e4;

    const layout = () => {
      if (!heads.length) return;
      const w = c.clientWidth;
      dpr = Math.min(2, devicePixelRatio || 1);
      cols = w > 1000 ? 62 : w > 600 ? 44 : 30;
      // a short back row takes the remainder, centred, so the front rows are full
      back = N % cols;
      cw = w / (cols - 0.5);
      size = cw * 1.12;
      rh = size * 0.8;
      top = 18;
      const h = top + size + rh * (Math.ceil(N / cols) - 1);
      c.style.height = `${h}px`;
      c.width = w * dpr;
      c.height = h * dpr;
      sprites = heads.map((img) => {
        const s = document.createElement("canvas");
        s.width = s.height = Math.ceil(size * dpr);
        const g = s.getContext("2d")!;
        g.imageSmoothingQuality = "high";
        g.drawImage(img, 0, 0, s.width, s.height);
        return s;
      });
      draw();
    };
    const draw = () => {
      raf = 0;
      let moving = false;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, c.width, c.height);
      for (let i = 0; i < N; i++) {
        const row = i < back ? 0 : 1 + (((i - back) / cols) | 0);
        const col = i < back ? i + ((cols - back) >> 1) : (i - back) % cols;
        const x = col * cw + (row % 2 ? cw / 2 : 0) - cw / 2;
        const y = top + row * rh;
        const d = Math.hypot(x + size / 2 - mx, y + size / 2 - my);
        const want = still ? 0 : Math.max(0, 1 - d / 110) * 18;
        lift[i] += (want - lift[i]) * 0.2;
        if (Math.abs(want - lift[i]) > 0.1) moving = true;
        ctx.drawImage(sprites[kind[i]], x, y - lift[i], size, size);
      }
      if (moving) wake();
    };
    const wake = () => {
      if (!raf && sprites.length) raf = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      wake();
    };
    const leave = () => {
      mx = my = -1e4;
      wake();
    };

    const ro = new ResizeObserver(() => c.clientWidth * dpr !== c.width && layout());
    Promise.all(
      outfits.map(async (o) => {
        const img = new Image();
        img.src = `/art/${o.id}-tiny.webp`;
        await img.decode();
        return img;
      }),
    )
      .then((imgs) => {
        if (dead) return;
        heads = imgs;
        layout();
        ro.observe(c);
      })
      .catch(() => {});
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerdown", move);
    c.addEventListener("pointerleave", leave);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerdown", move);
      c.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={ref} role="img" aria-label={`A crowd of ${supplyText} bear heads, one for every Plump`} className="block min-h-[26rem] w-full" />;
}
