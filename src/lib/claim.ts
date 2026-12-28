// Holder claim: holders of partner collections (Robinhood Chain, and some on Ethereum) claim a free Plumps mint spot.
// Shared by the API and the UI. A pool of its own, separate from the numbered list.
//
// Paste a wallet, and if it holds one of these it gets a spot: one per wallet, first come,
// up to CLAIM_CAP. No X account, no connecting, no signing.

import { X_HANDLE, site } from "./site";

// contracts: [] = not checked yet (add the address to switch it on)
// spots: this community's own limit, when it isn't CLAIM_PER. ends: its own deadline, when it isn't CLAIM_ENDS
export type Chain = "robinhood" | "ethereum";
export type Community = { name: string; contracts: string[]; logo: string; chain: Chain; spots?: number; ends?: number };
const rh = (name: string, logo: string, ...contracts: string[]): Community => ({ name, contracts, logo: `/communities/${logo}`, chain: "robinhood" });

export const COMMUNITIES: Community[] = [
  rh("CCFF00", "ccff00.svg", "0x505a22ffed8d37ebe580ffd98d2cdb0021189146"),
  rh("The Mutual Fun", "the-mutual-fun.jpg", "0x1215D567dc4E0F2999DcC262D78d1586ff97154F"), // the Seats
  rh("Suited Ape Society", "suited-ape-society.jpg", "0xe638f58c87258ece6c0eddc46f70327663635c69"),
  rh("Vaultlings", "vaultlings.jpg", "0x23708e501cbeaa92f45183197c673fdabf993484"),
  rh("WIF Outlaws", "wif-outlaws.jpg", "0x12a4c7659a4b7c4a2870b5167c4f8b014c7fa690"),
  rh("Clay Stonkz", "clay-stonks.jpg", "0xde0acefc89d4cf5f4ce45a4fb8a51aa355091b44"),
  rh("TMO Initiates", "tmo.jpg", "0x0d58589536f442da1c192c89232448c23d8b41bb"),
  rh("Companions by Wfit", "companions.jpg", "0x9224ab1dac093a8062119457c94a6c439e595a4c"),
  rh("Souls.club", "soul-club.jpg", "0xd6889961584a42dc5d8196bd82a4c6d0f2b684c5"), // Digital Humans
  rh("PERPs", "perps.jpg", "0x09d540a877a1bd07e4808e54e9de33e634cd5119"), // opensea.io/collection/perpsquad
  rh("Spacerz", "spacerz.jpg", "0xfa4ba3b58d937a68da3abf98a1dbaaef2da090d0"), // opensea.io/collection/spacerz-rh (x.com/SpacerzNFT), not the Polygon "spacerz"
  rh("Enter The Anime", "enter-the-anime.jpg", "0x08a72b0ad0ab7ffd1599d4b5a1b6373126ad0f68"), // opensea.io/collection/entertheanime-by-etalabs
  { ...rh("RebelKin", "rebelkin.jpg", "0xf061ce71fb0371316e256b45c0b21b35d0e32f21"), chain: "ethereum", spots: 50, ends: Date.parse("2026-12-29T12:15:00Z") }, // opensea.io/collection/official-rebelkin
];

export const logoOf = (name?: string) => COMMUNITIES.find((c) => c.name === name)?.logo;

// false: the claim is hidden. /claim and its API answer 404 to everyone but a signed-in admin,
// and the links to it (nav, footer, ticker, home page section) are left out.
export const CLAIM_PUBLIC = true;

// false: the claim is closed. New claims are refused; locked spots stay.
export const CLAIM_OPEN = true;
// The claim runs 24 hours: no new claims after this moment (Dec 24, 1:30 PM PST),
// except for communities with a deadline of their own (`ends`)
export const CLAIM_ENDS = Date.parse("2026-12-24T21:30:00Z");
const endOf = (c: Community) => c.ends ?? CLAIM_ENDS;
// The last deadline of all: what the countdown runs to
export const CLAIM_LAST = Math.max(...COMMUNITIES.map(endOf));
// The communities that can claim right now
export const liveCommunities = (now = Date.now()) => (CLAIM_OPEN ? COMMUNITIES.filter((c) => now < endOf(c)).map((c) => c.name) : []);
export const claimLive = (now = Date.now()) => liveCommunities(now).length > 0;
// Holder spots per community (unless it sets its own `spots`), first come. Enforced in the database, so it can't be passed.
export const CLAIM_PER = 60;
export const spotsFor = (name: string) => COMMUNITIES.find((c) => c.name === name)?.spots ?? CLAIM_PER;
export const CLAIM_CAP = COMMUNITIES.reduce((sum, c) => sum + (c.spots ?? CLAIM_PER), 0);

// The post a holder shares once their spot is locked
// The comment task's starting text, posted before claiming
export const claimCommentText = `Claiming my free ${X_HANDLE} mint 🐻💤`;

export const claimShareText = (community: string) =>
  `Claimed my free ${X_HANDLE} mint as a ${community} holder 🐻💤\n\n${community} holders claim free 👇\n${site.url.replace(/^https?:\/\//, "")}/claim`;

// A locked holder spot, as the claim API returns it
export type ClaimResult = { wallet: string; n: number; community: string; at: number };

export type ClaimStats = { claimed: number; cap: number; open: boolean; endsAt: number; byCommunity: Record<string, number> };
