"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CLAIM_CAP, CLAIM_PER, COMMUNITIES, claimShareText, logoOf, type ClaimResult, type ClaimStats } from "@/lib/claim";
import { WALLET } from "@/lib/entry";

const fmt = (n: number) => n.toLocaleString("en-US");
const short = (a?: string) => (a ? `${a.slice(0, 6)}…${a.slice(-4)}` : "");
const openX = (url: string) => window.open(url, "_blank", "noopener,noreferrer");
const intent = (path: string, params: Record<string, string>) => `https://x.com/intent/${path}?${new URLSearchParams(params)}`;
const field = "w-full min-w-0 rounded-full border-2 border-white/20 bg-black/40 px-5 py-2.5 text-white placeholder:text-white/40 focus:border-neon focus:outline-none";

function Logo({ name, className = "" }: { name?: string; className?: string }) {
  const src = logoOf(name);
  if (!src) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" className={`aspect-square shrink-0 rounded-full border-2 border-white/15 bg-white/10 object-cover ${className}`} />;
}

function Problem({ children }: { children: React.ReactNode }) {
  return <p role="alert" className="mt-4 rounded-2xl border border-[#ff7a5c]/60 bg-[#ff7a5c]/10 px-4 py-2 font-bold text-[#ffb3a3]">{children}</p>;
}

// ---------- live count ----------
function useStats() {
  const [stats, setStats] = useState<ClaimStats | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    const load = () => fetch("/api/claim").then((r) => r.json()).then((d) => live && setStats(d)).catch(() => {});
    load();
    const id = setInterval(() => !document.hidden && load(), 20_000);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, [tick]);
  return { stats, refresh: () => setTick((t) => t + 1) };
}

function Bar({ stats }: { stats: ClaimStats | null }) {
  const claimed = stats?.claimed ?? 0;
  const cap = stats?.cap ?? CLAIM_CAP;
  return (
    <div className="mt-6 max-w-xl">
      <p className="text-xl font-bold">
        <span className="fat glow text-4xl font-normal text-neon">{stats ? fmt(claimed) : "…"}</span> of {fmt(cap)} holder spots claimed
      </p>
      <div role="progressbar" aria-label="Holder spots claimed" aria-valuemin={0} aria-valuemax={cap} aria-valuenow={claimed} className="mt-2 h-6 overflow-hidden rounded-full border border-white/20 bg-white/[.06]">
        <div className="h-full rounded-full bg-gradient-to-r from-green to-neon shadow-[0_0_16px_rgb(204_255_0/0.6)] transition-[width] duration-700" style={{ width: `${Math.min(100, (claimed / cap) * 100)}%` }} />
      </div>
      <p className="mt-2 text-white/70">{claimed >= cap ? "Every holder spot is gone." : `${CLAIM_PER} spots per community, ${fmt(cap - claimed)} left. First come, one per wallet.`}</p>
    </div>
  );
}

// ---------- the claim ----------
const SAVED = "plumps_claim_wallet";

function ClaimBox({ onClaimed }: { onClaimed: () => void }) {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mine, setMine] = useState<{ claim: ClaimResult; already?: boolean } | null>(null);

  // Show the ticket again to someone who claimed on this device
  useEffect(() => {
    const w = localStorage.getItem(SAVED);
    if (!w || !WALLET.test(w)) return;
    fetch(`/api/claim?wallet=${w}`)
      .then((r) => r.json())
      .then((d) => d.claim && setMine({ claim: d.claim, already: true }))
      .catch(() => {});
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const wallet = typed.trim();
    if (!WALLET.test(wallet)) return setError("That isn't a valid wallet. It starts with 0x followed by 40 characters.");
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/claim", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ wallet }) });
      const d = await res.json();
      if (d.claim) {
        localStorage.setItem(SAVED, d.claim.wallet);
        setMine({ claim: d.claim, already: d.already });
        onClaimed();
      } else setError(d.error ?? "That didn't go through. Try again.");
    } catch {
      setError("That didn't go through. Check your connection and try again.");
    }
    setBusy(false);
  };

  if (mine) return <Ticket claim={mine.claim} already={mine.already} onAnother={() => { setMine(null); setTyped(""); }} />;

  return (
    <form onSubmit={submit} className="panel rounded-[2rem] p-6 sm:p-8">
      <h2 className="text-2xl font-extrabold">Paste your wallet</h2>
      <label htmlFor="claim-wallet" className="mt-2 block text-white/80">
        The Robinhood Chain wallet that holds your NFT. It&apos;s the wallet that mints. No X, no connecting, no signing.
      </label>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <input id="claim-wallet" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="0x…" spellCheck={false} autoComplete="off" className={`${field} font-mono text-sm`} />
        <button disabled={busy || !typed.trim()} className="btn btn-neon shrink-0 text-lg">{busy ? "Reading the chain…" : "Claim"}</button>
      </div>
      {error && <Problem>{error}</Problem>}
      <p className="mt-4 text-sm text-white/55">One spot per wallet. Already claimed? Paste the same wallet to see your spot.</p>
    </form>
  );
}

// ---------- the locked ticket ----------
function Ticket({ claim, already, onAnother }: { claim: ClaimResult; already?: boolean; onAnother: () => void }) {
  return (
    <div className="panel relative overflow-hidden rounded-[2rem] shadow-[0_0_60px_rgb(204_255_0/0.15)]">
      <div className="grid sm:grid-cols-[1fr_auto]">
        <div className="p-6 sm:p-8">
          <p className="text-sm font-extrabold uppercase tracking-[0.25em] text-green">{already ? "Your holder spot" : "Holder spot locked"}</p>
          <p className="fat puffy mt-3 text-[clamp(4rem,12vw,6.5rem)]">H#{String(claim.n).padStart(3, "0")}</p>
          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
            <dt className="text-white/55">Community</dt>
            <dd className="font-bold">{claim.community}</dd>
            <dt className="text-white/55">Mint wallet</dt>
            <dd className="font-mono font-bold">{short(claim.wallet)}</dd>
            <dt className="text-white/55">Claimed</dt>
            <dd className="font-bold">{new Date(claim.at).toLocaleDateString()}</dd>
          </dl>
        </div>
        <div className="flex items-center justify-center border-t-2 border-dashed border-white/15 p-6 sm:border-l-2 sm:border-t-0">
          <Logo name={claim.community} className="w-28 -rotate-6 border-neon shadow-[0_0_30px_rgb(204_255_0/0.35)]" />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-white/10 p-5 sm:px-8">
        <button type="button" onClick={() => openX(intent("post", { text: claimShareText(claim.community) }))} className="btn btn-neon">Post it on X</button>
        <a href="/list" className="btn btn-ghost">Join the list too</a>
        <button type="button" onClick={onAnother} className="ml-auto underline underline-offset-4">Claim with another wallet</button>
      </div>
    </div>
  );
}

// ---------- who's eligible ----------
// ---------- who's eligible: every community on a ring around the bear ----------
function Orbit({ stats }: { stats: ClaimStats | null }) {
  const n = COMMUNITIES.length;
  return (
    <section aria-labelledby="who" className="relative">
      <div className="text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-neon/40 bg-neon/10 px-4 py-1.5 text-lg font-extrabold text-neon sm:text-xl">
          <span aria-hidden className="h-2.5 w-2.5 animate-pulse rounded-full bg-neon shadow-[0_0_10px_#ccff00]" />
          Holder claim · Free mint
        </p>
        <h1 id="who" className="fat mt-4 text-[clamp(2.4rem,6vw,4.8rem)]">
          {n} Robinhood Chain <span className="glow text-neon">communities</span> claim free
        </h1>
      </div>

      <div className="orbit relative mx-auto mt-6 aspect-square w-[min(94vw,44rem)]">
        {/* rings */}
        <div aria-hidden className="absolute inset-[9%] rounded-full border border-neon/25 shadow-[0_0_40px_rgb(204_255_0/0.12)_inset]" />
        <div aria-hidden className="absolute inset-[24%] rounded-full border border-dashed border-white/10" />
        {/* the bear in the middle */}
        <div aria-hidden className="halo absolute inset-[24%] rounded-full" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/cap-hoodie.webp" alt="" className="breathe absolute left-1/2 top-[22%] w-[46%] -translate-x-1/2 [mask-image:linear-gradient(#000_62%,transparent_92%)]" />
        <ul className="orbit-spin absolute inset-0">
          {COMMUNITIES.map((c, i) => {
            const claimed = stats?.byCommunity[c.name] ?? 0;
            return (
              <li key={c.name} className="orbit-item" style={{ ["--a" as string]: `${(i * 360) / n}deg` }}>
                <div className="orbit-upright group flex flex-col items-center">
                  <Logo name={c.name} className="w-full border-[3px] border-white/20 transition duration-300 group-hover:scale-110 group-hover:border-neon group-hover:shadow-[0_0_28px_rgb(204_255_0/0.55)]" />
                  <span className="mt-1.5 hidden w-[150%] text-center text-[0.72rem] font-extrabold leading-tight sm:block">{c.name}</span>
                  <span className={`mt-0.5 hidden text-[0.62rem] font-extrabold uppercase sm:block ${claimed >= CLAIM_PER ? "text-white/40" : "text-green"}`}>
                    {claimed >= CLAIM_PER ? "Full" : `${CLAIM_PER - claimed}/${CLAIM_PER} left`}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* names, for phones where the ring has no room for them */}
      <ul className="mx-auto -mt-2 flex max-w-xl flex-wrap justify-center gap-2 sm:hidden">
        {COMMUNITIES.map((c) => (
          <li key={c.name} className="rounded-full border border-white/15 bg-white/[.05] px-3 py-1 text-sm font-bold">{c.name}</li>
        ))}
      </ul>
    </section>
  );
}

export default function ClaimApp() {
  const { stats, refresh } = useStats();
  return (
    <div className="relative mx-auto max-w-[72rem] px-5 pb-24 pt-8 sm:px-8 md:pt-12">
      <Orbit stats={stats} />
      <div className="mt-12 grid items-start gap-x-12 gap-y-8 md:grid-cols-[1fr_1.15fr]">
        <div>
          <h2 className="fat text-[clamp(2.2rem,4.5vw,3.6rem)]">
            Hold one? <span className="glow text-neon">Claim a free Plump.</span>
          </h2>
          <p className="mt-4 max-w-md text-xl text-white/80">If your wallet holds any of these, you get a free mint spot of your own, on top of the list. Paste your wallet and it&apos;s locked. That&apos;s it.</p>
          <Bar stats={stats} />
        </div>
        <ClaimBox onClaimed={refresh} />
      </div>
    </div>
  );
}
