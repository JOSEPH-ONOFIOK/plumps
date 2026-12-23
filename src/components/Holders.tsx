import Link from "next/link";
import { CLAIM_CAP, COMMUNITIES } from "@/lib/claim";

// Home page: the partner communities, and the way to the holder claim
export default function Holders() {
  return (
    <section className="relative overflow-hidden border-y border-white/10 bg-black">
      <div className="mx-auto flex max-w-[80rem] flex-col gap-8 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <p className="text-sm font-extrabold uppercase tracking-[0.25em] text-green">Holder claim</p>
          <h2 className="fat mt-2 text-[clamp(2.4rem,5vw,4rem)]">
            Holding one of these? <span className="glow text-neon">Claim free.</span>
          </h2>
          <p className="mt-3 text-lg text-white/75">{CLAIM_CAP} spots for holders of {COMMUNITIES.length} Robinhood Chain communities, on top of the list. First come.</p>
          <Link href="/claim" className="btn btn-neon mt-6 text-lg">Check your wallet</Link>
        </div>
        <ul aria-label="Communities that can claim" className="flex max-w-xl flex-wrap gap-2 md:justify-end">
          {COMMUNITIES.map((c, i) => (
            <li key={c.name} title={c.name} style={{ transform: `rotate(${((i * 37) % 13) - 6}deg)` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.logo} alt={c.name} loading="lazy" className="h-14 w-14 rounded-full border-2 border-white/15 bg-white/10 object-cover transition hover:scale-110 hover:border-neon sm:h-16 sm:w-16" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
