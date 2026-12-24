import { isAdmin, keyMatches } from "@/lib/server/admin";
import { store } from "@/lib/server/store";

// GET /api/admin/claims (signed in to /admin) or ?key=ADMIN_KEY → CSV of every holder claim, spot order
export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get("key");
  if (!(await isAdmin()) && !keyMatches(key)) return new Response("Not found", { status: 404 });
  const rows = (await store.holderAll()).map((c) => [String(c.n), c.wallet, c.community, new Date(c.at).toISOString(), c.quote ?? ""]);
  const cell = (s: string) => `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  const csv = [["holder_spot", "wallet", "community", "claimed_at", "comment_link"], ...rows].map((r) => r.map(cell).join(",")).join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": 'attachment; filename="plumps-holder-claims.csv"' } });
}
