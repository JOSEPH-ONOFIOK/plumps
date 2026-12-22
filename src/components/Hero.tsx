"use client";

import Link from "next/link";
import Bear from "./Bear";
import { Chart } from "./Chart";
import { Nav } from "./ui";
import { site, supplyText } from "@/lib/site";
import { useOutfit } from "@/lib/outfit";

export default function Hero() {
  const outfit = useOutfit();
  return (
    <header className="night relative overflow-hidden">
      <div aria-hidden className="stars pointer-events-none absolute inset-0" />
      <div aria-hidden className="grid-lines pointer-events-none absolute inset-0" />
      <Chart className="absolute inset-x-0 bottom-0 h-[55%]" />
      <Nav />
      <div className="relative">
        {/* FREE [bear] MINT: side by side around his head on wide screens, one line above him on phones */}
        <h1 aria-label="Plumps. Free mint." className="fat puffy pointer-events-none relative z-0 flex justify-center gap-[0.25em] pt-4 text-[17.5vw] md:absolute md:inset-x-0 md:top-[clamp(2rem,9vh,7rem)] md:justify-between md:gap-0 md:px-[3.5vw] md:pt-0 md:text-[13.2vw]">
          <span>FREE</span>
          <span>MINT</span>
        </h1>
        <div className="rise relative z-10 mx-auto -mb-2 mt-2 w-[112vw] -translate-x-[6vw] md:mt-0 md:w-[min(46vw,calc(100svh-18.5rem))] md:min-w-[21rem] md:translate-x-[2%]">
          <div aria-hidden className="halo absolute left-[8%] top-[2%] aspect-square w-[84%] rounded-full" />
          <Bear outfit={outfit} eager talks sizes="(min-width: 768px) 50vw, 112vw" />
        </div>
      </div>
      <div className="on-neon relative z-20 bg-neon text-ink">
        <div className="mx-auto flex max-w-[90rem] flex-col gap-5 px-5 py-6 sm:px-8 md:flex-row md:items-center md:justify-between">
          <p className="fat whitespace-nowrap text-[clamp(3.2rem,9vw,7.5rem)]">{supplyText} supply</p>
          <div className="flex flex-wrap gap-3 md:shrink-0 md:flex-nowrap">
            <Link href="/list" className="btn btn-dark text-lg">Join the list</Link>
            <a href={site.x} target="_blank" rel="noreferrer" className="btn text-lg">Follow on X</a>
          </div>
        </div>
      </div>
    </header>
  );
}
