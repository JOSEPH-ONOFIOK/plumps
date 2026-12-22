"use client";

import { useEffect, useState } from "react";
import { useSession } from "./Session";
import { allClosed, listIsFull, type Spots } from "@/lib/entry";

const fmt = (n: number) => n.toLocaleString("en-US");
const EVERY_MS = 20_000;

// Live count of claimed spots. Once the list is full the waitlist bar appears under it.
export default function SpotsBar() {
  const { entry } = useSession();
  const [spots, setSpots] = useState<Spots | null>(null);
  const mine = entry?.spot ?? entry?.wait;

  // Polls while the tab is visible, and again right after this visitor gets a number
  useEffect(() => {
    let live = true;
    const load = async () => {
      if (document.hidden) return;
      try {
        const d = await (await fetch("/api/pulse")).json();
        if (live && d.spots) setSpots(d.spots);
      } catch {}
    };
    load();
    const id = setInterval(load, EVERY_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      live = false;
      clearInterval(id);
      document.removeEventListener("visibilitychange", load);
    };
  }, [mine]);

  if (!spots) return null;
  const full = listIsFull(spots);
  const closed = allClosed(spots);
  return (
    <div className="mt-6 max-w-xl">
      <Bar label="spots" taken={spots.taken} cap={spots.cap} />
      {full && !!spots.waitCap && (
        <div className="mt-5">
          <p className="mb-2 text-lg font-bold">{closed ? "The list and the waitlist are both full." : "The list is full. The waitlist is open."}</p>
          <Bar label="waitlist spots" taken={spots.waitTaken ?? 0} cap={spots.waitCap} />
        </div>
      )}
      {!full && <p className="mt-2 text-white/70">Finish all five tasks to get a spot. Once they&apos;re gone, it&apos;s the waitlist.</p>}
    </div>
  );
}

function Bar({ label, taken, cap }: { label: string; taken: number; cap: number }) {
  return (
    <>
      <p className="text-xl font-bold">
        <span className="fat glow text-4xl font-normal text-neon">{fmt(taken)}</span> of {fmt(cap)} {label} taken
      </p>
      <div role="progressbar" aria-label={`${label} taken`} aria-valuemin={0} aria-valuemax={cap} aria-valuenow={taken} className="mt-2 h-6 overflow-hidden rounded-full border border-white/20 bg-white/[.06]">
        <div className="h-full rounded-full bg-gradient-to-r from-green to-neon shadow-[0_0_16px_rgb(204_255_0/0.6)] transition-[width] duration-700" style={{ width: `${Math.min(100, (taken / cap) * 100)}%` }} />
      </div>
    </>
  );
}
