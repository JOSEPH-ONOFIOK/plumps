import { bad } from "@/lib/server/api";
import { clientIp } from "@/lib/server/auth";
import { CLAIM_CAP, CLAIM_LAST, CLAIM_PUBLIC, claimLive, liveCommunities, spotsFor, type ClaimResult, type ClaimStats } from "@/lib/claim";
import { isAdmin } from "@/lib/server/admin";
import { WALLET } from "@/lib/entry";
import { X_HANDLE } from "@/lib/site";
import { findHoldings, isBurn } from "@/lib/server/holdings";
import { store, type HolderClaim } from "@/lib/server/store";
import { formatOnly } from "@/lib/server/xpost";

// POST { wallet, check: true } → which listed communities this wallet holds, and which of
// those still have spots. Claims nothing.
// POST { wallet, quote } → claims a holder spot for that wallet. quote: the link to their
// comment on the claim post, required, one wallet per link. No X account, no signing:
// if the wallet holds a listed NFT it gets the next spot, one per
// wallet, up to spotsFor(community) each. Asking again for a wallet that already claimed returns its spot.
// Hidden until CLAIM_PUBLIC: answers like it isn't there, except to a signed-in admin
const hidden = async () => !CLAIM_PUBLIC && !(await isAdmin());
const notFound = () => new Response("Not found", { status: 404 });

export async function POST(req: Request) {
  if (await hidden()) return notFound();
  try {
    return await claim(req);
  } catch (e) {
    console.error("claim failed", e);
    return bad("Something went wrong. Please try again.", 500);
  }
}

const FULL = `All ${CLAIM_CAP.toLocaleString("en-US")} holder spots are claimed.`;
const fullFor = (found: string[]) =>
  found.length === 1
    ? `All the spots for ${found[0]} holders are claimed.`
    : `All the spots for your communities (${found.join(", ")}) are claimed.`;
const pub = (c: HolderClaim): ClaimResult => ({ wallet: c.wallet, n: c.n, community: c.community, at: c.at });

async function claim(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { wallet?: unknown; check?: unknown; quote?: unknown };
  const check = body.check === true;
  const wallet = String(body.wallet ?? "").trim();
  if (!WALLET.test(wallet) || isBurn(wallet)) return bad("That isn't a wallet you can claim with. It starts with 0x followed by 40 characters.");

  // Already claimed: show their spot, even after the claim closes
  const mine = await store.holderOf(wallet);
  if (mine) return Response.json({ claim: pub(mine), already: true });
  if (!claimLive()) return bad("The holder claim has ended.", 403);

  // Each check reads the chain: 15 per network every 10 minutes
  if (!(await store.limit(`claim:${clientIp(req)}`, 15, 600))) return bad("Too many checks. Try again in a few minutes.", 429);
  const stats = await store.holderStats();
  if (stats.claimed >= CLAIM_CAP) return bad(FULL, 409);

  // the quote link, before reading the chain: no claim without one
  const q = check ? null : formatOnly(String(body.quote ?? ""));
  if (q && !q.ok) return bad("Paste the link to your comment. It looks like x.com/you/status/123…");
  if (q?.ok && q.link.toLowerCase().includes(`/${X_HANDLE.slice(1).toLowerCase()}/status/`)) return bad("That's our post. Paste the link to your own comment on it.");

  const { found: held, down } = await findHoldings(wallet);
  if (!held.length) {
    return down
      ? bad("We couldn't check your wallet just now. Try again in a minute.", 503)
      : bad("No NFT from the listed communities in this wallet.");
  }
  // only communities whose own deadline hasn't passed
  const live = liveCommunities();
  const found = held.filter((c) => live.includes(c));
  if (!found.length) return bad(`The claim for ${held.join(", ")} holders has ended.${live.length ? ` Open now: ${live.join(", ")}.` : ""}`, 403);
  if (check) {
    const open = found.filter((c) => (stats.byCommunity[c] ?? 0) < spotsFor(c));
    return Response.json({ eligible: found, open });
  }
  if (!q?.ok) return bad("Paste the link to your comment.");
  const r = await store.claimHolder(wallet, found, q.link);
  if (r === "full") return bad(fullFor(found), 409);
  if (r === "quote_used") return bad("That comment link was already used to claim for another wallet. Each wallet needs its own comment.", 409);
  return Response.json({ claim: pub(r) });
}

// GET → holder spots claimed, in total and per community
//     ?wallet=0x… → that wallet's spot, if it has one
export async function GET(req: Request) {
  if (await hidden()) return notFound();
  const wallet = new URL(req.url).searchParams.get("wallet");
  if (wallet) {
    if (!WALLET.test(wallet)) return bad("Not a wallet.");
    const c = await store.holderOf(wallet).catch(() => null);
    return Response.json({ claim: c ? pub(c) : null }, { headers: { "Cache-Control": "no-store" } });
  }
  const s = await store.holderStats().catch(() => ({ claimed: 0, byCommunity: {} }));
  const data: ClaimStats = { ...s, cap: CLAIM_CAP, open: claimLive(), endsAt: CLAIM_LAST };
  // not cached by the CDN while hidden, so an admin's answer never reaches the public
  return Response.json(data, { headers: { "Cache-Control": CLAIM_PUBLIC ? "public, s-maxage=15, stale-while-revalidate=30" : "private, no-store" } });
}
