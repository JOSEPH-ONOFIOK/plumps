// Server only: which claim communities a wallet holds, read live from each community's chain.
// One batched JSON-RPC request per chain: balanceOf(wallet) on every contract.

import { COMMUNITIES, type Chain } from "../claim";

const RPC: Record<Chain, string> = {
  robinhood: process.env.ROBINHOOD_RPC_URL || "https://rpc.mainnet.chain.robinhood.com",
  ethereum: process.env.ETHEREUM_RPC_URL || "https://ethereum-rpc.publicnode.com",
};
const BALANCE_OF = "0x70a08231";

// Burned NFTs sit here: never let them count
const BURN = new Set(["0x0000000000000000000000000000000000000000", "0x000000000000000000000000000000000000dead", "0xdead000000000000000042069420694206942069"]);
export const isBurn = (a: string) => BURN.has(a.toLowerCase());

type RpcReply = { id: number; result?: string; error?: { message: string } };

type Call = { community: string; contract: string };

// One chain's contracts. ok: false when any contract went unanswered.
async function readChain(chain: Chain, wallet: string): Promise<{ held: string[]; ok: boolean }> {
  const calls: Call[] = COMMUNITIES.filter((c) => c.chain === chain).flatMap((c) => c.contracts.map((contract) => ({ community: c.name, contract })));
  if (!calls.length) return { held: [], ok: true };
  const data = BALANCE_OF + wallet.toLowerCase().replace(/^0x/, "").padStart(64, "0");
  try {
    const res = await fetch(RPC[chain], {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(calls.map((k, id) => ({ jsonrpc: "2.0", id, method: "eth_call", params: [{ to: k.contract, data }, "latest"] }))),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`rpc ${res.status}`);
    const replies = (await res.json()) as RpcReply[];
    if (!Array.isArray(replies)) throw new Error("rpc: not a batch reply");
    const held = new Set<string>();
    for (const r of replies) {
      const k = calls[r.id];
      if (k && r.result && r.result !== "0x" && BigInt(r.result) > BigInt(0)) held.add(k.community);
    }
    // a reply missing for a contract we don't already have counts as the chain being down
    const answered = new Set(replies.filter((r) => r.result !== undefined).map((r) => r.id));
    return { held: [...held], ok: !calls.some((k, id) => !answered.has(id) && !held.has(k.community)) };
  } catch (e) {
    console.error(`holdings check failed (${chain})`, e);
    return { held: [], ok: false };
  }
}

// found: the communities held, in list order. down: nothing found, and a chain couldn't be read.
export async function findHoldings(wallet: string): Promise<{ found: string[]; down: boolean }> {
  const reads = await Promise.all((Object.keys(RPC) as Chain[]).map((chain) => readChain(chain, wallet)));
  const held = new Set(reads.flatMap((r) => r.held));
  return { found: COMMUNITIES.map((c) => c.name).filter((n) => held.has(n)), down: !held.size && reads.some((r) => !r.ok) };
}
