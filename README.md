# Transit Solana Route Planner

![Transit route planner infographic](assets/transit-infographic.svg)

An original, unofficial, wallet-free planner built for the Superteam Earn
**“Create & Earn with Transit: Share Your Trading Experience”** bounty by Transit Finance.

Most bounty posts repeat the headline. This one makes the headline usable:
it turns Transit's published **0.3% base aggregation trading fee** into the
numbers a trader actually decides with, and pairs it with a Solana-first
route checklist.

## What Transit is (official listing facts)

- A multichain trading aggregator supporting **swaps and cross-chain
  transfers across 31 major blockchains, including Bitcoin, Ethereum,
  BNB Chain, and Solana**.
- **Base aggregation trading fee: 0.3%** — a low-fee multichain trading experience.
- Core features: Swap, Bridge (including via the candlestick-chart trading
  interface), Limit Orders (Ethereum, Solana, BNB Chain, Polygon,
  Robinhood Chain, Arbitrum, Base), Perpetuals, Buy Crypto with Fiat, Market.

## What this tool does

1. **Fee reality check** — enter a trade size, see the 0.3% base fee in
   dollars. Example: a $250 trade → **$0.75** base fee; $1,000 → **$3.00**.
2. **Round-trip honesty** — swapping in and later back out at 0.3% each way
   needs roughly a **0.60%** favourable price move just to offset the two
   base fees (`1 / 0.997² − 1`), before network fees and slippage.
3. **Swap vs cross-chain decision** — same chain both sides = swap;
   different chains = cross-chain route. Worked Solana example:
   USDC on Solana → USDC on Base.
4. **Limit-order planner** — distance from current price to your target,
   direction (buy-the-dip vs sell-into-strength), and the base fee if filled.
5. **Copy-paste pre-trade checklist** generated from your own inputs:
   live quote, gas, slippage, destination chain/token, transaction hash.

## Run it

No build step, no dependencies, no wallet connection:

```bash
# any static server, or just open index.html
npx serve .
node test.mjs   # verifies the fee maths
```

## Honest limits

This planner models **only** the published 0.3% base aggregation fee.
A live Transit quote also reflects network/gas fees, slippage, price
impact and the chosen route — the received amount on the quote screen is
the number that matters. Educational tool, not financial advice. Always
confirm the destination chain and token before signing anything.

## Sources

- Official Superteam Earn listing: https://superteam.fun/earn/listing/create-and-earn-with-transit-share-your-trading-experience
- Transit app / docs are linked from that listing.

## Author

Built by [@nrarifqi](https://x.com/nrarifqi) (GitHub: queenking69) as an
original entry for the Transit Finance bounty on Superteam Earn.
