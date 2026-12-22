"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { outfits, type OutfitId } from "@/lib/site";

const LINES = ["No.", "Five more minutes.", "It's free. Let me sleep.", "You again.", "Poke one of the other 2,499."];

// The bear. Every outfit is drawn in the same pose and frame, so changing
// clothes is one picture wiping over another. Poke him and he squishes.
export default function Bear({ outfit, sizes, eager = false, talks = false }: { outfit: OutfitId; sizes: string; eager?: boolean; talks?: boolean }) {
  const body = useRef<HTMLSpanElement>(null);
  const [worn, setWorn] = useState<{ now: OutfitId; before: OutfitId | null }>({ now: outfit, before: null });
  const [pokes, setPokes] = useState(0);
  const [saying, setSaying] = useState(false);
  if (worn.now !== outfit) setWorn({ now: outfit, before: worn.now });

  const squish = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    body.current?.animate(
      [
        { transform: "scale(1,1)" },
        { transform: "scale(1.07,0.9)", offset: 0.18 },
        { transform: "scale(0.96,1.05)", offset: 0.42 },
        { transform: "scale(1.02,0.98)", offset: 0.68 },
        { transform: "scale(1,1)" },
      ],
      { duration: 620, easing: "ease-out" },
    );
  };

  useEffect(() => {
    if (worn.before) squish();
  }, [worn]);
  useEffect(() => {
    if (!pokes) return;
    const t = setTimeout(() => setSaying(false), 2400);
    return () => clearTimeout(t);
  }, [pokes]);

  return (
    <button
      type="button"
      aria-label="Poke the bear"
      onClick={() => {
        squish();
        setPokes((n) => n + 1);
        setSaying(true);
      }}
      className="relative block aspect-square w-full select-none"
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      <span ref={body} className="absolute inset-0 block origin-bottom">
        <span className="breathe absolute inset-0 block">
          {outfits.map((o) => (
            <Image
              key={o.id}
              src={`/art/${o.id}.webp`}
              alt={o.id === worn.now ? "A big pink bear, eyes shut, not impressed" : ""}
              width={1024}
              height={1024}
              sizes={sizes}
              loading={eager ? "eager" : "lazy"}
              draggable={false}
              className={`absolute inset-0 h-full w-full ${o.id === worn.now ? `z-10 ${worn.before ? "dressed" : ""}` : o.id === worn.before ? "leaving" : "invisible"}`}
            />
          ))}
        </span>
      </span>
      {talks && (
        <span aria-live="polite" className="pointer-events-none absolute left-[66%] top-[1%] z-20">
          {saying ? (
            <span className="block w-max max-w-[44vw] rounded-3xl rounded-bl-none border-[3px] border-ink bg-white px-4 py-2 text-left text-base font-extrabold sm:text-xl">{LINES[(pokes - 1) % LINES.length]}</span>
          ) : (
            <span aria-hidden className="zzz fat glow block text-[clamp(1.6rem,4vw,3.4rem)] text-neon">
              <span className="text-[1em]">z</span>
              <span className="-translate-y-2 text-[1.3em]">z</span>
              <span className="text-[1.7em]">z</span>
            </span>
          )}
        </span>
      )}
    </button>
  );
}
