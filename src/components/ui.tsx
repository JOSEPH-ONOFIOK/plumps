import Link from "next/link";
import { site, supplyText } from "@/lib/site";
import { CLAIM_PUBLIC } from "@/lib/claim";

const listCapText = site.listCap.toLocaleString("en-US");
const tape = [`${site.mintPrice} mint`, `${supplyText} supply`, `${site.chain} Chain`, `First ${listCapText} get a spot`, ...(CLAIM_PUBLIC ? ["Holders claim free"] : []), `Mint date ${site.mintDate}`];

// A stock ticker of the facts. Screen readers get one plain sentence instead.
export function Notice() {
  const run = (hidden: boolean) => (
    <span aria-hidden={hidden || undefined} className="flex shrink-0">
      {tape.map((t) => (
        <span key={t} className="flex items-center gap-3 whitespace-nowrap px-6">
          <span className="text-green">▲</span>
          {t}
        </span>
      ))}
    </span>
  );
  return (
    <div className="overflow-hidden border-b border-white/10 bg-black py-2.5 text-base font-extrabold uppercase tracking-wider text-neon sm:text-lg">
      <p className="sr-only">{tape.join(". ")}.</p>
      <div aria-hidden className="ticker">
        {run(true)}
        {run(true)}
      </div>
    </div>
  );
}

export function Nav() {
  return (
    <nav className="relative z-30 mx-auto flex max-w-[90rem] items-center justify-between gap-4 px-5 py-4 sm:px-8">
      <Link href="/" className="fat puffy text-4xl sm:text-5xl">PLUMPS</Link>
      <div className="flex items-center gap-5 font-bold">
        {CLAIM_PUBLIC && <Link href="/claim" className="underline-offset-4 hover:text-neon hover:underline">Claim</Link>}
        <a href={site.x} target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-neon hover:underline">X</a>
        {site.opensea && <a href={site.opensea} target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-neon hover:underline">OpenSea</a>}
        <Link href="/list" className="btn btn-neon !px-5 !py-2">Join the list</Link>
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black px-5 py-10 text-white sm:px-8">
      <div className="mx-auto flex max-w-[80rem] flex-wrap items-center justify-between gap-6">
        <span className="fat glow text-4xl text-neon">PLUMPS</span>
        <div className="flex gap-6 font-bold">
          <Link href="/list" className="hover:text-neon">The list</Link>
          {CLAIM_PUBLIC && <Link href="/claim" className="hover:text-neon">Holder claim</Link>}
          <a href={site.x} target="_blank" rel="noreferrer" className="hover:text-neon">@plumpshq on X</a>
        </div>
      </div>
    </footer>
  );
}
