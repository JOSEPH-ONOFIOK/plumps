import Crowd from "@/components/Crowd";
import Hero from "@/components/Hero";
import Holders from "@/components/Holders";
import { CLAIM_PUBLIC } from "@/lib/claim";
import Wardrobe from "@/components/Wardrobe";
import { Footer, Notice } from "@/components/ui";
import { site, supplyText } from "@/lib/site";

const facts = [
  ["Price", site.mintPrice],
  ["Supply", supplyText],
  ["Mint date", site.mintDate],
  ["Chain", site.chain],
];

export default function Home() {
  return (
    <main className="overflow-x-clip">
      <Notice />
      <Hero />
      <Wardrobe />
      {CLAIM_PUBLIC && <Holders />}
      <section id="mint" className="night relative overflow-hidden">
        <div aria-hidden className="grid-lines pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-[80rem] px-5 pt-16 sm:px-8 md:pt-24">
          <h2 className="fat text-[clamp(2.8rem,8vw,7rem)]">This is all <span className="glow text-neon">{supplyText}</span>.</h2>
          <p className="mt-4 max-w-xl text-xl text-white/80">One head per Plump. When they&apos;re gone, that&apos;s it. Run your hand over them, they hate it.</p>
          <dl className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {facts.map(([k, v]) => (
              <div key={k} className="panel rounded-3xl px-5 py-5">
                <dt className="text-sm font-bold uppercase tracking-widest text-white/60">{k}</dt>
                <dd className="fat mt-2 text-[clamp(1.7rem,4.2vw,3.2rem)] text-neon">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative mt-12">
          <Crowd />
        </div>
      </section>
      <Footer />
    </main>
  );
}
