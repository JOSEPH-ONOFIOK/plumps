"use client";

import { useState } from "react";
import { LuCheck, LuDownload } from "react-icons/lu";
import Bear from "./Bear";
import { useSession } from "./Session";
import SpotsBar from "./Spots";
import { downloadCard } from "@/lib/card";
import { TASK_ORDER, WALLET, isComplete, type PublicEntry } from "@/lib/entry";
import { PINNED_ID, X_HANDLE, site, spotLabel, supplyText, waitLabel } from "@/lib/site";
import { useOutfit } from "@/lib/outfit";

const open = (url: string) => window.open(url, "_blank", "noopener,noreferrer");
const intent = (path: string, params: Record<string, string>) => `https://x.com/intent/${path}?${new URLSearchParams(params)}`;
const field = "w-full min-w-0 rounded-full border-2 border-white/20 bg-black/40 px-5 py-2.5 text-white placeholder:text-white/40 focus:border-neon focus:outline-none";

export default function ListApp() {
  const { ready, entry } = useSession();
  const outfit = useOutfit();
  const done = !!entry && isComplete(entry);
  return (
    <div className="relative mx-auto grid max-w-[80rem] gap-x-12 px-5 pt-6 sm:px-8 md:grid-cols-[1fr_1.1fr] md:pt-10">
      <div className="pb-16 md:order-2 md:min-h-[42rem] md:pb-24">
        {!done && <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-neon/40 bg-neon/10 px-4 py-1.5 text-xl font-extrabold text-neon sm:text-2xl"><span aria-hidden className="h-2.5 w-2.5 animate-pulse rounded-full bg-neon shadow-[0_0_10px_#ccff00]" />Open to the first {site.listCap.toLocaleString("en-US")}.</p>}
        <h1 className="fat text-[clamp(2.9rem,6.5vw,5.4rem)]">{!done ? "Get on the list." : entry.review === "approved" ? "You're in. Go to sleep." : entry.review === "rejected" ? "Not this time." : entry.spot || !entry.wait ? "Entry's in. Go to sleep." : "You're on the waitlist."}</h1>
        <SpotsBar />
        {!ready ? <p className="mt-6 text-xl">Waking him up…</p> : !entry ? <SignIn /> : done ? <Done entry={entry} /> : <Tasks entry={entry} />}
      </div>
      <div className="relative mx-auto w-full max-w-[34rem] self-end md:sticky md:bottom-0 md:order-1">
        <div aria-hidden className="halo absolute left-[8%] top-[4%] aspect-square w-[84%] rounded-full" />
        <Bear outfit={outfit} eager sizes="(min-width: 768px) 34rem, 100vw" />
      </div>
    </div>
  );
}

function Problem({ children }: { children: React.ReactNode }) {
  return <p role="alert" className="mt-3 rounded-2xl border border-[#ff7a5c]/60 bg-[#ff7a5c]/10 px-4 py-2 font-bold text-[#ffb3a3]">{children}</p>;
}

function SignIn() {
  const { auth, notice, connect, devConnect } = useSession();
  const [handle, setHandle] = useState("");
  const [error, setError] = useState<string>();
  return (
    <div className="mt-5 max-w-lg text-xl">
      <p className="text-white/80">The mint is free and there are only {supplyText}. Connect X, finish five quick tasks, and leave the wallet you&apos;ll mint with.</p>
      {notice && <Problem>{notice}</Problem>}
      <div className="mt-7">
        {auth === "x" && <button onClick={() => connect()} className="btn btn-neon text-lg">Connect X</button>}
        {auth === "off" && (
          <>
            <p className="font-bold">Sign-ups aren&apos;t open yet. We&apos;ll post on X when they are.</p>
            <a href={site.x} target="_blank" rel="noreferrer" className="btn btn-neon mt-4 text-lg">Follow {X_HANDLE}</a>
          </>
        )}
        {auth === "dev" && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setError((await devConnect(handle)).error);
            }}
          >
            <label htmlFor="dev" className="text-base font-bold">Local testing: type any X handle</label>
            <div className="mt-2 flex gap-2">
              <input id="dev" value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="@you" className={field} />
              <button className="btn btn-neon">Go</button>
            </div>
            {error && <Problem>{error}</Problem>}
          </form>
        )}
      </div>
    </div>
  );
}

function Task({ title, done, children }: { title: string; done: boolean; children: React.ReactNode }) {
  return (
    <li className="border-b border-white/10 py-5 last:border-0">
      <div className="flex items-start gap-3">
        <span aria-hidden className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${done ? "border-neon bg-neon text-ink shadow-[0_0_12px_rgb(204_255_0/0.6)]" : "border-white/30"}`}>
          {done && <LuCheck strokeWidth={4} className="h-4 w-4" />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-extrabold">
            {title}
            {done && <span className="sr-only"> (done)</span>}
          </h2>
          {children}
        </div>
      </div>
    </li>
  );
}

function Tasks({ entry }: { entry: PublicEntry }) {
  const { task, disconnect } = useSession();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<{ at: string; text: string } | null>(null);
  const [link, setLink] = useState("");
  const [wallet, setWallet] = useState("");
  const [editing, setEditing] = useState(false);
  const [posted, setPosted] = useState(false);
  const d = entry.done;
  const count = TASK_ORDER.filter((t) => d[t]).length;
  const post = site.pinnedPost || site.x;
  const what = PINNED_ID ? "pinned post" : "latest post";

  const run = async (at: string, body: Record<string, unknown>) => {
    setBusy(at);
    setError(null);
    const r = await task({ task: at, ...body });
    setBusy(null);
    if (r.error) setError({ at, text: r.error });
    return !r.error;
  };
  const err = (at: string) => error?.at === at && <Problem>{error.text}</Problem>;

  return (
    <>
      <p className="mt-4 text-lg">
        <b>@{entry.handle}</b>, {count} of {TASK_ORDER.length} done.{" "}
        <button onClick={disconnect} className="underline underline-offset-4">Not you?</button>
      </p>
      <ol className="panel mt-6 rounded-[2rem] px-5 sm:px-7">
        <Task title={`Follow ${X_HANDLE} and turn on notifications 🔔`} done={!!d.follow}>
          {!d.follow && (
            <button disabled={!!busy} onClick={() => { open(intent("follow", { screen_name: X_HANDLE.slice(1) })); run("follow", {}); }} className="btn btn-neon mt-3">Follow</button>
          )}
          {err("follow")}
        </Task>

        <Task title={`Like and repost our ${what}`} done={!!d.engage}>
          {!d.engage && (
            <div className="mt-3 flex flex-wrap gap-2">
              {(["like", "repost"] as const).map((a) => {
                const ok = a === "like" ? entry.liked : entry.reposted;
                return (
                  <button key={a} disabled={!!busy || ok} onClick={() => { open(PINNED_ID ? intent(a === "like" ? "like" : "retweet", { tweet_id: PINNED_ID }) : post); run("engage", { action: a }); }} className="btn btn-neon">
                    {a === "like" ? (ok ? "Liked" : "Like") : ok ? "Reposted" : "Repost"}
                  </button>
                );
              })}
            </div>
          )}
          {err("engage")}
        </Task>

        <Task title="Reply to it and tag a friend" done={!!d.tag}>
          {!d.tag && (
            <form onSubmit={(e) => { e.preventDefault(); run("tag", { link }); }} className="mt-3 grid gap-2">
              <button type="button" onClick={() => open(PINNED_ID ? intent("post", { in_reply_to: PINNED_ID }) : post)} className="btn btn-neon justify-self-start">Write a reply</button>
              <label htmlFor="reply" className="mt-1">Then paste the link to your reply</label>
              <div className="flex gap-2">
                <input id="reply" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://x.com/you/status/…" spellCheck={false} className={field} />
                <button disabled={!!busy || !link.trim()} className="btn btn-ghost">Save</button>
              </div>
            </form>
          )}
          {err("tag")}
        </Task>

        <Task title={`Add your ${site.chain} Chain wallet`} done={!!d.wallet}>
          {d.wallet && !editing ? (
            <p className="mt-1">
              {entry.wallet!.slice(0, 6)}…{entry.wallet!.slice(-4)}{" "}
              <button onClick={() => { setWallet(entry.wallet!); setEditing(true); }} className="underline underline-offset-4">Change</button>
            </p>
          ) : (
            <form onSubmit={async (e) => { e.preventDefault(); if (await run("wallet", { wallet })) setEditing(false); }} className="mt-3">
              <label htmlFor="wallet">Paste your 0x address. We never ask you to sign or connect.</label>
              <div className="mt-2 flex gap-2">
                <input id="wallet" value={wallet} onChange={(e) => setWallet(e.target.value)} placeholder="0x…" spellCheck={false} autoComplete="off" className={field} />
                <button disabled={!!busy || !WALLET.test(wallet.trim())} className="btn btn-ghost">Save</button>
              </div>
            </form>
          )}
          {err("wallet")}
        </Task>

        <Task title={`Post your Plumps card and tag ${X_HANDLE}`} done={!!d.post}>
          {count < TASK_ORDER.length - 1 ? (
            <p className="mt-1 text-white/60">Opens when the other four are done.</p>
          ) : (
            <div className="mt-3">
              <CardButtons handle={entry.handle} />
              <label className="mt-4 flex cursor-pointer items-start gap-3">
                <input type="checkbox" checked={posted} onChange={(e) => setPosted(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-neon" />
                I posted my card and tagged {X_HANDLE}.
              </label>
              <button disabled={!posted || !!busy} onClick={() => run("post", { confirm: true })} className="btn btn-neon mt-4 text-lg">Put me on the list</button>
            </div>
          )}
          {err("post")}
        </Task>
      </ol>
    </>
  );
}

function CardButtons({ handle }: { handle: string }) {
  const outfit = useOutfit();
  const [failed, setFailed] = useState(false);
  return (
    <div className="flex flex-wrap gap-2">
      <button onClick={() => downloadCard(handle, outfit).then(() => setFailed(false), () => setFailed(true))} className="btn btn-neon"><LuDownload aria-hidden /> Download card</button>
      <button onClick={() => open(intent("post", { text: `I want a Plump. ${X_HANDLE}, free mint, ${supplyText} supply. Do not wake.` }))} className="btn btn-ghost">Post on X</button>
      {failed && <Problem>The card didn&apos;t download. Try again.</Problem>}
    </div>
  );
}

function Done({ entry }: { entry: PublicEntry }) {
  const { disconnect } = useSession();
  const status =
    entry.review === "approved" ? "You're approved. See you at the mint." : entry.review === "rejected" ? "This entry wasn't approved." : entry.spot ? "We're checking entries by hand. Come back here to see if you're approved." : entry.wait ? "The list filled up before you finished. This is your place in line." : "We have your entry.";
  return (
    <div className="mt-5 max-w-lg text-xl">
      {(entry.spot || entry.wait) && <p className="fat puffy text-[clamp(4.5rem,11vw,8.5rem)]">{entry.spot ? spotLabel(entry.spot) : waitLabel(entry.wait!)}</p>}
      <p className="mt-5">{status}</p>
      <p className="mt-2 text-lg">
        <b>@{entry.handle}</b>, {entry.wallet!.slice(0, 6)}…{entry.wallet!.slice(-4)}.{" "}
        <button onClick={disconnect} className="underline underline-offset-4">Sign out</button>
      </p>
      <div className="mt-7">
        <CardButtons handle={entry.handle} />
      </div>
    </div>
  );
}
