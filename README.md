# Plumps

Next.js site and allowlist for the Plumps NFT collection. Free mint, 2,500 supply.

- `npm run dev`: run locally. Without X keys, /list lets you type any handle to test. /admin key is `dev-admin`.
- `src/lib/site.ts`: mint date, chain, OpenSea link, pinned post. Edit this first.
- `.env.example`: the settings needed to go live.
- `assets/` holds the original art; `node scripts/cutout.mjs` makes the transparent versions.
