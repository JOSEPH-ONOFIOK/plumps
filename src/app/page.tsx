import Crowd from "@/components/Crowd";
import Hero from "@/components/Hero";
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
      <section id="mint" className="bg-neon">
        <div className="mx-auto max-w-[80rem] px-5 pt-16 sm:px-8 md:pt-24">
          <h2 className="fat text-[clamp(2.8rem,8vw,7rem)]">This is all {supplyText}.</h2>
          <p className="mt-4 max-w-xl text-xl">One head per Plump. When they&apos;re gone, that&apos;s it. Run your hand over them, they hate it.</p>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-[auto_auto_auto_auto] lg:justify-between">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-lg font-bold">{k}</dt>
                <dd className="fat mt-1 text-[clamp(2rem,8.5vw,3.75rem)]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-12">
          <Crowd />
        </div>
      </section>
      <Footer />
    </main>
  );
}
