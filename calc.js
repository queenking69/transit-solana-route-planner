// Transit Solana Route Planner — pure calculation helpers.
// Facts used (official Superteam Earn listing, Transit Finance):
//  - Transit is a multichain trading aggregator: swaps + cross-chain
//    transfers across 31 major blockchains, including Solana.
//  - Base aggregation trading fee: 0.3%.
// Everything else here is arithmetic on user inputs. Network (gas) fees,
// slippage, price impact and route differences are NOT included and must
// be read from the live quote in the Transit app before signing anything.

export const TRANSIT_BASE_FEE_RATE = 0.003; // 0.3%
export const SUPPORTED_CHAINS_EXAMPLE = [
  "Solana", "Ethereum", "BNB Chain", "Bitcoin", "Polygon", "Arbitrum", "Base",
];

function assertPositive(name, value) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive number`);
  }
}

/** Base aggregation fee + amount left after that fee alone. */
export function baseFee(amountUsd, rate = TRANSIT_BASE_FEE_RATE) {
  assertPositive("amountUsd", amountUsd);
  if (!Number.isFinite(rate) || rate < 0 || rate >= 1) {
    throw new RangeError("rate must be between 0 and 1");
  }
  const fee = amountUsd * rate;
  return { amountUsd, rate, fee, afterBaseFee: amountUsd - fee };
}

/**
 * Round-trip cost if you swap in and later swap back at the same rate,
 * and the favourable price move needed just to offset those two fees.
 * breakevenMove = 1 / (1 - rate)^2 - 1
 */
export function roundTrip(amountUsd, rate = TRANSIT_BASE_FEE_RATE) {
  assertPositive("amountUsd", amountUsd);
  const oneWay = baseFee(amountUsd, rate);
  const backAgain = baseFee(oneWay.afterBaseFee, rate);
  return {
    amountUsd,
    rate,
    totalFees: amountUsd - backAgain.afterBaseFee,
    afterRoundTrip: backAgain.afterBaseFee,
    breakevenMovePct: (1 / (1 - rate) ** 2 - 1) * 100,
  };
}

/** Fee table for a list of trade sizes — the "what does 0.3% really mean" view. */
export function feeTable(sizes = [50, 100, 250, 500, 1000, 5000, 10000]) {
  return sizes.map((s) => {
    const { fee, afterBaseFee } = baseFee(s);
    const rt = roundTrip(s);
    return { size: s, fee, afterBaseFee, roundTripFees: rt.totalFees };
  });
}

/**
 * Limit-order planner: how far is your target from the current price,
 * and what would the base fee be if the order fills at that size?
 * Transit lists limit orders on Ethereum, Solana, BNB Chain, Polygon,
 * Robinhood Chain, Arbitrum and Base (per the official listing).
 */
export function limitPlan({ currentPrice, targetPrice, amountUsd }) {
  assertPositive("currentPrice", currentPrice);
  assertPositive("targetPrice", targetPrice);
  assertPositive("amountUsd", amountUsd);
  const distancePct = ((targetPrice - currentPrice) / currentPrice) * 100;
  const direction = distancePct < 0 ? "buy-the-dip" : distancePct > 0 ? "sell-into-strength" : "at-market";
  const { fee, afterBaseFee } = baseFee(amountUsd);
  return { currentPrice, targetPrice, amountUsd, distancePct, direction, feeIfFilled: fee, afterBaseFeeIfFilled: afterBaseFee };
}

/**
 * Route decision: same chain = swap, different chains = bridge/transfer.
 * Solana must be one side for this bounty entry's walkthrough, but the
 * planner itself works for any pair the user types/selects.
 */
export function routeKind(fromChain, toChain) {
  if (!fromChain || !toChain) throw new RangeError("both chains are required");
  return fromChain.trim().toLowerCase() === toChain.trim().toLowerCase()
    ? "swap"
    : "cross-chain";
}

/** A copy-paste pre-trade checklist generated from the user's own inputs. */
export function buildChecklist({ fromChain, toChain, fromToken, toToken, amountUsd, slippagePct }) {
  const kind = routeKind(fromChain, toChain);
  const { fee, afterBaseFee } = baseFee(amountUsd);
  const lines = [
    `Route: ${fromToken} on ${fromChain} -> ${toToken} on ${toChain} (${kind})`,
    `Size: $${amountUsd.toFixed(2)} | Transit base aggregation fee 0.3% = $${fee.toFixed(2)} | after base fee only: $${afterBaseFee.toFixed(2)}`,
    `[ ] Read the live quote: received amount, route, and estimated time`,
    `[ ] Check network/gas fee and slippage tolerance${slippagePct ? ` (planned: ${slippagePct}%)` : ""} — these are separate from the 0.3% base fee`,
    `[ ] Confirm destination chain + token contract/mint before signing`,
    kind === "cross-chain"
      ? `[ ] Cross-chain: keep the transaction hash and wait for destination confirmation`
      : `[ ] Same-chain swap: confirm the received token balance after settlement`,
    `[ ] Never sign a transaction you cannot explain in one sentence`,
  ];
  return lines.join("\n");
}
