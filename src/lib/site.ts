// Everything you may want to change lives here.
export const site = {
  name: "Plumps",
  tagline: "Free mint. 2,500 supply.",
  description: "2,500 big, grumpy bears who would rather be asleep. Free mint on Robinhood Chain.",
  url: "https://plumpsrh.xyz",
  x: "https://x.com/plumpshq",
  // Empty hides the OpenSea link
  opensea: "",
  // The post people like, repost and reply to. Until it's set, those tasks open the X profile.
  pinnedPost: "https://x.com/plumpshq/status/2135451978310603217",
  supply: 2500,
  mintPrice: "Free",
  mintDate: "TBA",
  chain: "Robinhood",
  // The first this-many people to finish every task get a numbered spot. After that they
  // join the waitlist, and once that fills too, sign-ups close.
  listCap: 777,
  waitlistCap: 1000,
  // true = check each reply link against X. false = accept any X link and mark it "unchecked" in /admin.
  checkPostLinks: false,
};

export const supplyText = site.supply.toLocaleString("en-US");

export const outfits = [
  { id: "plain", name: "Nothing", note: "Came as he is." },
  { id: "cap-hoodie", name: "Cap and hoodie", note: "Dressed for a nap on the bus." },
  { id: "top-hat", name: "Top hat and shirt", note: "Has a meeting. Won't attend." },
] as const;
export type OutfitId = (typeof outfits)[number]["id"];

export const spotLabel = (n: number) => `#${String(n).padStart(4, "0")}`;
export const waitLabel = (n: number) => `W#${String(n).padStart(4, "0")}`;
export const X_HANDLE = `@${/x\.com\/(\w{1,15})/i.exec(site.x)?.[1] ?? ""}`;
export const PINNED_ID = /\/status(?:es)?\/(\d+)/.exec(site.pinnedPost)?.[1] ?? "";
