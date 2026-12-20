import Link from "next/link";
import { site, supplyText } from "@/lib/site";

export function Notice() {
  return (
    <p className="on-ink bg-ink px-4 py-2.5 text-center text-lg font-extrabold text-neon sm:text-xl">
      {site.mintPrice} mint. {supplyText} supply. {site.chain} Chain.
    </p>
  );
}

export function Nav() {
  return (
    <nav className="relative z-30 mx-auto flex max-w-[90rem] items-center justify-between gap-4 px-5 py-4 sm:px-8">
      <Link href="/" className="fat puffy text-4xl sm:text-5xl">PLUMPS</Link>
      <div className="flex items-center gap-5 font-bold">
        <a href={site.x} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">X</a>
        {site.opensea && <a href={site.opensea} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">OpenSea</a>}
        <Link href="/list" className="btn !px-5 !py-2">Join the list</Link>
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="on-ink bg-ink px-5 py-10 text-white sm:px-8">
      <div className="mx-auto flex max-w-[80rem] flex-wrap items-center justify-between gap-6">
        <span className="fat text-4xl text-green">PLUMPS</span>
        <div className="flex gap-6 font-bold">
          <Link href="/list" className="hover:text-neon">The list</Link>
          <a href={site.x} target="_blank" rel="noreferrer" className="hover:text-neon">@plumpshq on X</a>
        </div>
      </div>
    </footer>
  );
}
