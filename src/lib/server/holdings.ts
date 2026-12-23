// Server only: which claim communities a wallet holds, read live from Robinhood Chain.
// One batched JSON-RPC request: balanceOf(wallet) on every contract.

import { COMMUNITIES } from "../claim";

const RPC = process.env.ROBINHOOD_RPC_URL || "https://rpc.mainnet.chain.robinhood.com";
const BALANCE_OF = "0x70a08231";

// Burned NFTs sit here: never let them count
const BURN = new Set(["0x0000000000000000000000000000000000000000", "0x000000000000000000000000000000000000dead", "0xdead000000000000000042069420694206942069"]);
export const isBurn = (a: string) => BURN.has(a.toLowerCase());

type RpcReply = { id: number; result?: string; error?: { message: string } };

// found: the communities held, in list order. down: the chain couldn't be read.
export async function findHoldings(wallet: string): Promise<{ found: string[]; down: boolean }> {
  const calls = COMMUNITIES.flatMap((c) => c.contracts.map((contract) => ({ community: c.name, contract })));
  const data = BALANCE_OF + wallet.toLowerCase().replace(/^0x/, "").padStart(64, "0");
  try {
    const res = await fetch(RPC, {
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
    const missing = calls.some((k, id) => !answered.has(id) && !held.has(k.community));
    return { found: COMMUNITIES.map((c) => c.name).filter((n) => held.has(n)), down: missing && !held.size };
  } catch (e) {
    console.error("holdings check failed", e);
    return { found: [], down: true };
  }
}
