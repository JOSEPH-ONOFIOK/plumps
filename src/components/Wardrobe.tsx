"use client";

import Image from "next/image";
import Link from "next/link";
import Bear from "./Bear";
import { outfits } from "@/lib/site";
import { setOutfit, useOutfit } from "@/lib/outfit";

export default function Wardrobe() {
  const outfit = useOutfit();
  return (
    <section id="wardrobe" className="relative overflow-hidden bg-[#07120a]">
      <div aria-hidden className="pointer-events-none absolute -left-[10%] bottom-0 aspect-square w-[70%] rounded-full bg-[radial-gradient(closest-side,rgb(0_200_5/0.35),transparent)]" />
      <div className="relative mx-auto grid max-w-[80rem] items-end gap-x-12 px-5 pt-16 sm:px-8 md:grid-cols-2 md:pt-24">
        <div className="self-center pb-10 md:order-2 md:pb-24">
          <h2 className="fat text-[clamp(2.8rem,6vw,5rem)]">Dress him. <span className="glow text-neon">He won&apos;t help.</span></h2>
          <p className="mt-5 max-w-md text-xl text-white/80">Same bear, same mood, different clothes. Whatever you pick goes on your Plumps card.</p>
          <div role="radiogroup" aria-label="Outfit" className="mt-8 grid gap-3">
            {outfits.map((o) => (
              <label
                key={o.id}
                className={`flex cursor-pointer items-center gap-4 rounded-3xl border-2 py-2 pl-3 pr-5 transition has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-neon ${o.id === outfit ? "border-neon bg-neon/10 shadow-[0_0_24px_rgb(204_255_0/0.25)]" : "border-white/10 bg-white/[.04] hover:border-white/30"}`}
              >
                <input type="radio" name="outfit" checked={o.id === outfit} onChange={() => setOutfit(o.id)} className="sr-only" />
                <Image src={`/art/${o.id}-head.webp`} alt="" width={64} height={64} unoptimized className="rounded-2xl bg-white/[.06]" />
                <span>
                  <b className="block text-xl font-extrabold">{o.name}</b>
                  <span className="text-white/65">{o.note}</span>
                </span>
              </label>
            ))}
          </div>
          <Link href="/list" className="btn btn-neon mt-8 text-lg">Take him to the list</Link>
        </div>
        <div className="mx-auto w-full max-w-[38rem] md:order-1">
          <Bear outfit={outfit} sizes="(min-width: 768px) 38rem, 100vw" />
        </div>
      </div>
    </section>
  );
}
