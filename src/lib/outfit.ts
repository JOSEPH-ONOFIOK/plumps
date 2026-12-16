"use client";

import { useSyncExternalStore } from "react";
import { outfits, type OutfitId } from "./site";

// The outfit picked on the home page, remembered so the same bear turns up on /list and the card
const KEY = "plumps_outfit";
const START: OutfitId = "cap-hoodie";
let value: OutfitId | null = null;
const subs = new Set<() => void>();

function read(): OutfitId {
  if (value) return value;
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {}
  return (value = outfits.find((o) => o.id === saved)?.id ?? START);
}

export function setOutfit(id: OutfitId) {
  value = id;
  try {
    localStorage.setItem(KEY, id);
  } catch {}
  subs.forEach((s) => s());
}

export const useOutfit = () =>
  useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => void subs.delete(cb);
    },
    read,
    () => START,
  );
