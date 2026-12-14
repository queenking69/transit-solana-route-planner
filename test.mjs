import assert from "node:assert/strict";
import { baseFee, roundTrip, feeTable, limitPlan, routeKind, buildChecklist } from "./calc.js";

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

// 0.3% of $1,000 is $3.00
close(baseFee(1000).fee, 3);
close(baseFee(1000).afterBaseFee, 997);
// 0.3% of $50 is $0.15
close(baseFee(50).fee, 0.15);
// Round trip at 0.3% each way: breakeven move = 1/0.997^2 - 1 ≈ 0.6027%
close(roundTrip(1000).breakevenMovePct, 0.602708, 1e-5);
close(roundTrip(1000).afterRoundTrip, 994.009);
// Fee table is monotonic
const t = feeTable();
for (let i = 1; i < t.length; i++) assert.ok(t[i].fee > t[i - 1].fee);
// Limit plan: target 10% below current = buy-the-dip
const lp = limitPlan({ currentPrice: 200, targetPrice: 180, amountUsd: 500 });
close(lp.distancePct, -10);
assert.equal(lp.direction, "buy-the-dip");
close(lp.feeIfFilled, 1.5);
// Route kind
assert.equal(routeKind("Solana", "solana"), "swap");
assert.equal(routeKind("Solana", "Base"), "cross-chain");
// Checklist mentions the fee and the route
const c = buildChecklist({ fromChain: "Solana", toChain: "Base", fromToken: "USDC", toToken: "USDC", amountUsd: 250, slippagePct: 0.5 });
assert.match(c, /cross-chain/);
assert.match(c, /\$0\.75/);
// Invalid inputs throw instead of silently producing nonsense
assert.throws(() => baseFee(0), RangeError);
assert.throws(() => limitPlan({ currentPrice: 0, targetPrice: 1, amountUsd: 1 }), RangeError);

console.log("All planner tests passed.");
