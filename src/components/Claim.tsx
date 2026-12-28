"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CLAIM_CAP, CLAIM_LAST, COMMUNITIES, claimCommentText, claimShareText, liveCommunities, logoOf, spotsFor, type ClaimResult, type ClaimStats } from "@/lib/claim";
import { WALLET } from "@/lib/entry";
import { PINNED_ID, X_HANDLE, site } from "@/lib/site";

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

// ---------- the 24 hour countdown ----------
// The time, once a second; null until mounted so the server and browser render the same
function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

// The communities still open, when others have closed; null when all are open or none is.
// Before mounting it assumes the last window, so the server and browser render the same.
function onlyOpen(now: number | null): string[] | null {
  const live = liveCommunities(now ?? CLAIM_LAST - 1);
  return live.length && live.length < COMMUNITIES.length ? live : null;
}

// What's left for one community: "12 left", "Full" or "Closed". null until the count has loaded.
function spotsLeft(name: string, stats: ClaimStats | null, now: number | null) {
  if (!stats?.byCommunity) return null;
  const n = Math.max(0, spotsFor(name) - (stats.byCommunity[name] ?? 0));
  if (!n) return { open: false, text: "Full" };
  if (!stats.open || !liveCommunities(now ?? CLAIM_LAST - 1).includes(name)) return { open: false, text: "Closed" };
  return { open: true, text: `${fmt(n)} left` };
}

function Countdown({ now }: { now: number | null }) {
  const left = now === null ? null : Math.max(0, CLAIM_LAST - now);
  if (left === 0) return <p className="mt-5 text-2xl font-extrabold text-white/70">The holder claim has ended.</p>;
  const s = left === null ? null : Math.floor(left / 1000);
  const parts = s === null ? ["--", "--", "--"] : [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((v) => String(v).padStart(2, "0"));
  return (
    <div className="mt-6" role="timer" aria-label="Time left to claim">
      <p className="text-sm font-extrabold uppercase tracking-[0.25em] text-green">Claim closes in</p>
      <div className="mt-2 flex items-start justify-center gap-2 sm:gap-3">
        {parts.map((v, i) => (
          <div key={i} className="flex items-start gap-2 sm:gap-3">
            {i > 0 && <span aria-hidden className="fat pt-1 text-[clamp(2rem,5vw,3.4rem)] text-neon/70">:</span>}
            <div className="min-w-[4.4rem] rounded-2xl border-2 border-neon/40 bg-black/50 px-3 py-1.5 shadow-[0_0_24px_rgb(204_255_0/0.18)] sm:min-w-[5.6rem]">
              <p className="fat glow text-[clamp(2.2rem,6vw,3.8rem)] tabular-nums leading-none text-neon">{v}</p>
              <p className="mt-1 text-[0.65rem] font-extrabold uppercase tracking-[0.2em] text-white/55">{["hours", "mins", "secs"][i]}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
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

function Bar({ stats, only }: { stats: ClaimStats | null; only: string[] | null }) {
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
      <p className="mt-2 text-white/70">{claimed >= cap ? "Every holder spot is gone." : only ? `Open now for ${only.join(", ")} holders. First come, one per wallet.` : `${fmt(cap - claimed)} left. First come, one per wallet.`}</p>
    </div>
  );
}

// ---------- the claim ----------
const SAVED = "plumps_claim_wallet";
const TASKS_SAVED = "plumps_claim_tasks";

// Done once opened: X doesn't say whether it happened, and the claim doesn't ask
const post = site.pinnedPost || site.x;
const TASKS = [
  { id: "follow", label: `Follow ${X_HANDLE} and turn on notifications 🔔`, button: "Follow", url: intent("follow", { screen_name: X_HANDLE.slice(1) }) },
  { id: "like", label: "Like the pinned post", button: "Like", url: PINNED_ID ? intent("like", { tweet_id: PINNED_ID }) : post },
  { id: "repost", label: "Repost it", button: "Repost", url: PINNED_ID ? intent("retweet", { tweet_id: PINNED_ID }) : post },
  { id: "comment", label: "Comment on it", button: "Comment", url: PINNED_ID ? intent("post", { in_reply_to: PINNED_ID, text: claimCommentText }) : post },
] as const;
type TaskKey = (typeof TASKS)[number]["id"];

// The comment is the one task that needs proof: the link to it
const QUOTE_LINK = /^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com\/(\w{1,15})\/status(?:es)?\/\d+/i;
const quoteOk = (s: string) => {
  const m = QUOTE_LINK.exec(s.trim());
  return !!m && m[1].toLowerCase() !== X_HANDLE.slice(1).toLowerCase();
};

function Tasks({ done, onDo, quote, setQuote }: { done: Set<TaskKey>; onDo: (id: TaskKey) => void; quote: string; setQuote: (s: string) => void }) {
  return (
    <ol className="mt-5 grid gap-2.5">
      {TASKS.map((t, i) => {
        const ok = done.has(t.id);
        return (
          <li key={t.id} className={`flex flex-wrap items-center gap-3 rounded-2xl border-2 px-4 py-2.5 transition ${ok ? "border-neon/50 bg-neon/[.07]" : "border-white/10 bg-white/[.03]"}`}>
            <span aria-hidden className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 text-sm font-extrabold ${ok ? "border-neon bg-neon text-ink shadow-[0_0_12px_rgb(204_255_0/0.6)]" : "border-white/30"}`}>{ok ? "✓" : i + 1}</span>
            <span className="font-bold">{t.label}</span>
            <button type="button" onClick={() => { openX(t.url); onDo(t.id); }} className={`btn ml-auto shrink-0 px-4 py-1.5 text-sm ${ok ? "btn-ghost" : "btn-neon"}`}>
              {ok ? "Done" : t.button}
              {ok && <span className="sr-only"> (open again)</span>}
            </button>
            {t.id === "comment" && ok && (
              <div className="basis-full pb-1 pt-1">
                <label htmlFor="quote-link" className="text-sm font-bold text-white/80">Paste the link to your comment. No link, no claim.</label>
                <input id="quote-link" value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="https://x.com/you/status/…" spellCheck={false} autoComplete="off" className={`${field} mt-1.5 font-mono text-sm`} />
                {quote.trim() && !quoteOk(quote) && <p className="mt-1.5 text-sm font-bold text-[#ffb3a3]">That isn&apos;t the link to your own post on X.</p>}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function ClaimBox({ onClaimed, ended }: { onClaimed: () => void; ended: boolean }) {
  const [typed, setTyped] = useState("");
  const [done, setDone] = useState<Set<TaskKey>>(new Set());
  // tasks done on this device before: read after mounting, so the server render matches
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(TASKS_SAVED) ?? "[]") as TaskKey[];
        if (saved.length) setDone(new Set(saved));
      } catch {}
    }, 0);
    return () => clearTimeout(t);
  }, []);
  const markDone = (id: TaskKey) =>
    setDone((d) => {
      const next = new Set(d).add(id);
      localStorage.setItem(TASKS_SAVED, JSON.stringify([...next]));
      return next;
    });
  const [quote, setQuote] = useState("");
  const allDone = TASKS.every((t) => done.has(t.id)) && quoteOk(quote);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mine, setMine] = useState<{ claim: ClaimResult; already?: boolean } | null>(null);
  // step 1 passed: the wallet checked and the communities it holds
  const [checked, setChecked] = useState<{ wallet: string; eligible: string[]; open: string[] } | null>(null);

  // Show the ticket again to someone who claimed on this device
  useEffect(() => {
    const w = localStorage.getItem(SAVED);
    if (!w || !WALLET.test(w)) return;
    fetch(`/api/claim?wallet=${w}`)
      .then((r) => r.json())
      .then((d) => d.claim && setMine({ claim: d.claim, already: true }))
      .catch(() => {});
  }, []);

  const call = async (wallet: string, check: boolean) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/claim", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ wallet, check, quote: check ? undefined : quote.trim() }) });
      const d = await res.json();
      if (d.eligible) {
        if (!d.open.length) setError(d.eligible.length === 1 ? `All the spots for ${d.eligible[0]} holders are claimed.` : "All the spots for your communities are claimed.");
        else setChecked({ wallet, eligible: d.eligible, open: d.open });
      } else if (d.claim) {
        localStorage.setItem(SAVED, d.claim.wallet);
        setMine({ claim: d.claim, already: d.already });
        onClaimed();
      } else setError(d.error ?? "That didn't go through. Try again.");
    } catch {
      setError("That didn't go through. Check your connection and try again.");
    }
    setBusy(false);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const wallet = typed.trim();
    if (!WALLET.test(wallet)) return setError("That isn't a valid wallet. It starts with 0x followed by 40 characters.");
    call(wallet, true);
  };

  if (mine) return <Ticket claim={mine.claim} already={mine.already} onAnother={() => { setMine(null); setChecked(null); setTyped(""); }} />;

  if (ended)
    return (
      <div className="panel rounded-[2rem] p-6 sm:p-8">
        <h2 className="text-2xl font-extrabold">The holder claim has ended</h2>
        <p className="mt-2 text-white/80">Claimed in time? Paste the same wallet in a moment and your spot shows here. Everyone else can still join the list.</p>
        <a href="/list" className="btn btn-neon mt-5">Join the list</a>
      </div>
    );

  // step 2: eligible, do the tasks, then claim
  if (checked)
    return (
      <div className="panel rounded-[2rem] p-6 sm:p-8">
        <p className="text-sm font-extrabold uppercase tracking-[0.25em] text-green">✓ You&apos;re eligible</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {checked.eligible.map((c) => (
            <span key={c} className={`flex items-center gap-2 rounded-full border-2 py-1 pl-1 pr-3.5 font-bold ${checked.open.includes(c) ? "border-neon/50 bg-neon/[.08]" : "border-white/10 text-white/45 line-through"}`}>
              <Logo name={c} className="w-8" />
              {c}
            </span>
          ))}
        </div>
        <p className="mt-3 text-sm text-white/65">
          <span className="font-mono">{short(checked.wallet)}</span> holds {checked.eligible.length === 1 ? "this community" : "these communities"}.{" "}
          <button type="button" onClick={() => { setChecked(null); setError(null); }} className="underline underline-offset-4">Use another wallet</button>
        </p>

        <h2 className="mt-7 text-2xl font-extrabold">Do the tasks to claim</h2>
        <p className="mt-2 text-white/80">Each one opens X. Come back here when it&apos;s done.</p>
        <Tasks done={done} onDo={markDone} quote={quote} setQuote={setQuote} />
        <button type="button" disabled={busy || !allDone} onClick={() => call(checked.wallet, false)} className="btn btn-neon mt-6 w-full text-lg">
          {busy ? "Locking your spot…" : allDone ? "Claim my spot" : TASKS.every((t) => done.has(t.id)) ? "Paste your comment link to claim" : `Do all ${TASKS.length} tasks to claim`}
        </button>
        {error && <Problem>{error}</Problem>}
      </div>
    );

  // step 1: check the wallet
  return (
    <form onSubmit={submit} className="panel rounded-[2rem] p-6 sm:p-8">
      <h2 className="text-2xl font-extrabold">Check your wallet</h2>
      <label htmlFor="claim-wallet" className="mt-2 block text-white/80">
        Paste the wallet that holds your NFT to see if you&apos;re eligible. It&apos;s the wallet that mints. No connecting, no signing.
      </label>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <input id="claim-wallet" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="0x…" spellCheck={false} autoComplete="off" className={`${field} font-mono text-sm`} />
        <button disabled={busy || !typed.trim()} className="btn btn-neon shrink-0 text-lg">{busy ? "Reading the chain…" : "Check"}</button>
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
function Orbit({ stats, now }: { stats: ClaimStats | null; now: number | null }) {
  const n = COMMUNITIES.length;
  const only = onlyOpen(now);
  return (
    <section aria-labelledby="who" className="relative">
      <div className="text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-neon/40 bg-neon/10 px-4 py-1.5 text-lg font-extrabold text-neon sm:text-xl">
          <span aria-hidden className="h-2.5 w-2.5 animate-pulse rounded-full bg-neon shadow-[0_0_10px_#ccff00]" />
          Holder claim · Free mint
        </p>
        <Countdown now={now} />
        <h1 id="who" className="fat mt-4 text-[clamp(2.4rem,6vw,4.8rem)]">
          {only ? <><span className="glow text-neon">{only.join(", ")}</span> holders claim free</> : <>{n} <span className="glow text-neon">communities</span> claim free</>}
        </h1>
      </div>

      <div className="orbit relative mx-auto mt-6 aspect-square w-[min(94vw,44rem)]">
        {/* rings */}
        <div aria-hidden className="absolute inset-[9%] rounded-full border border-neon/25 shadow-[0_0_40px_rgb(204_255_0/0.12)_inset]" />
        <div aria-hidden className="absolute inset-[24%] rounded-full border border-dashed border-white/10" />
        {/* the bear in the middle */}
        <div aria-hidden className="halo absolute inset-[24%] rounded-full" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/green-fur.webp" alt="" className="breathe absolute left-1/2 top-[22%] w-[46%] -translate-x-1/2 [mask-image:linear-gradient(#000_62%,transparent_92%)]" />
        <ul className="orbit-spin absolute inset-0">
          {COMMUNITIES.map((c, i) => {
            const left = spotsLeft(c.name, stats, now);
            return (
              <li key={c.name} className="orbit-item" style={{ ["--a" as string]: `${(i * 360) / n}deg` }}>
                <div className="orbit-upright group flex flex-col items-center">
                  <Logo name={c.name} className="w-full border-[3px] border-white/20 transition duration-300 group-hover:scale-110 group-hover:border-neon group-hover:shadow-[0_0_28px_rgb(204_255_0/0.55)]" />
                  <span className="mt-1.5 hidden w-[150%] text-center text-[0.72rem] font-extrabold leading-tight sm:block">{c.name}</span>
                  {left && <span className={`mt-0.5 hidden text-[0.68rem] font-extrabold uppercase sm:block ${left.open ? "text-neon" : "text-white/40"}`}>{left.text}</span>}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* names, for phones where the ring has no room for them */}
      <ul className="mx-auto -mt-2 flex max-w-xl flex-wrap justify-center gap-2 sm:hidden">
        {COMMUNITIES.map((c) => {
          const left = spotsLeft(c.name, stats, now);
          return (
            <li key={c.name} className="rounded-full border border-white/15 bg-white/[.05] px-3 py-1 text-sm font-bold">
              {c.name}
              {left && <span className={`ml-1.5 ${left.open ? "text-neon" : "text-white/40"}`}>{left.text}</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function ClaimApp() {
  const { stats, refresh } = useStats();
  const now = useNow();
  const ended = (now !== null && now >= CLAIM_LAST) || stats?.open === false;
  const only = onlyOpen(now);
  return (
    <div className="relative mx-auto max-w-[72rem] px-5 pb-24 pt-8 sm:px-8 md:pt-12">
      <Orbit stats={stats} now={now} />
      <div className="mt-12 grid items-start gap-x-12 gap-y-8 md:grid-cols-[1fr_1.15fr]">
        <div>
          <h2 className="fat text-[clamp(2.2rem,4.5vw,3.6rem)]">
            Hold one? <span className="glow text-neon">Claim a free Plump.</span>
          </h2>
          <p className="mt-4 max-w-md text-xl text-white/80">If your wallet holds {only ? `a ${only.join(" or ")} NFT` : "any of these"}, you get a free mint spot of your own, on top of the list. Check your wallet, do four quick tasks, and it&apos;s locked. Claim before the countdown ends.</p>
          <Bar stats={stats} only={only} />
        </div>
        <ClaimBox onClaimed={refresh} ended={ended} />
      </div>
    </div>
  );
}
