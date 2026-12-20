"use client";

import Image from "next/image";
import Link from "next/link";
import Bear from "./Bear";
import { outfits } from "@/lib/site";
import { setOutfit, useOutfit } from "@/lib/outfit";

export default function Wardrobe() {
  const outfit = useOutfit();
  return (
    <section id="wardrobe" className="overflow-hidden bg-green">
      <div className="mx-auto grid max-w-[80rem] items-end gap-x-12 px-5 pt-16 sm:px-8 md:grid-cols-2 md:pt-24">
        <div className="self-center pb-10 md:order-2 md:pb-24">
          <h2 className="fat text-[clamp(2.8rem,6vw,5rem)]">Dress him. He won&apos;t help.</h2>
          <p className="mt-5 max-w-md text-xl">Same bear, same mood, different clothes. Whatever you pick goes on your Plumps card.</p>
          <div role="radiogroup" aria-label="Outfit" className="mt-8 grid gap-3">
            {outfits.map((o) => (
              <label
                key={o.id}
                className={`flex cursor-pointer items-center gap-4 rounded-3xl border-[3px] border-ink py-2 pl-3 pr-5 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink ${o.id === outfit ? "bg-neon" : "bg-mint hover:bg-white"}`}
              >
                <input type="radio" name="outfit" checked={o.id === outfit} onChange={() => setOutfit(o.id)} className="sr-only" />
                <Image src={`/art/${o.id}-head.webp`} alt="" width={64} height={64} unoptimized />
                <span>
                  <b className="block text-xl font-extrabold">{o.name}</b>
                  <span className="text-ink/80">{o.note}</span>
                </span>
              </label>
            ))}
          </div>
          <Link href="/list" className="btn mt-8 text-lg">Take him to the list</Link>
        </div>
        <div className="mx-auto w-full max-w-[38rem] md:order-1">
          <Bear outfit={outfit} sizes="(min-width: 768px) 38rem, 100vw" />
        </div>
      </div>
    </section>
  );
}
