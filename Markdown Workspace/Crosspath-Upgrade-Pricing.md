# Crosspath Upgrade Pricing

## Purpose

Crosspath upgrades should have an economic tradeoff. Investing in multiple upgrade paths can create powerful combinations, so a tower with several developed paths should cost more than an equally invested tower specializing in one path.

Pricing must be independent of purchase order. Players must not be able to reduce the total price by buying upgrades in a particular sequence.

## Core rule: price the configuration, not the purchase history

The tower's total upgrade value is calculated from its current upgrade configuration. When an upgrade is purchased, charge the difference between the new configuration's total value and the previous configuration's total value.

\[
\text{Purchase price} =
\text{Total cost after purchase}
-
\text{Total cost before purchase}
\]

This makes the final cost identical regardless of the order in which the player bought the upgrades.

Do not use a permanent per-purchase surcharge that depends on which path was bought first. Do not use an escalating historical penalty.

## Proposed Crosspath Cost Index

For each path, calculate its **path investment**: the sum of the normal base costs of the upgrades currently owned in that path.

Let:

- \(I_A, I_B, I_C, I_D\) be the investment in each path.
- \(r\) be the crosspath surcharge rate.
- \(B\) be the sum of all owned upgrades' normal base costs.

The total configuration cost is:

\[
C_{total} = B + r \sum_{i<j}\min(I_i,I_j)
\]

The sum considers every unique pair of paths. A path is not paired with itself.

### Initial tuning value

Use **10%** as the initial proposed surcharge rate:

\[
r = 0.10
\]

This is a starting balance value, not a permanently locked number. It can be tuned after comparing real tower costs and crosspath performance.

### Example

Assume C1 costs $100 and D1 costs $100.

| Configuration | Base investment | Crosspath surcharge | Total |
|---|---:|---:|---:|
| C1 only | $100 | $0 | $100 |
| D1 only | $100 | $0 | $100 |
| C1 + D1 | $200 | $10 | $210 |

Buying C1 then D1 costs the same as buying D1 then C1. The second purchase costs $110 in either order.

If a tower has investment in three or four paths, every unique pair contributes to the surcharge. This makes broad crosspathing progressively more expensive without relying on purchase history.

## Implementation requirements

- Store or derive each owned upgrade's normal base cost.
- Calculate path investment from owned upgrades, not from the order they were purchased.
- Calculate the total configuration cost using the same function everywhere prices are displayed or charged.
- On purchase, charge the difference between the new and old total configuration costs.
- Reject a purchase if the resulting marginal price is unaffordable.
- Selling or removing an upgrade, if that feature exists, must recalculate the configuration using the same formula.
- Avoid rounding each pair separately. Calculate the full surcharge first, then apply the game's normal currency rounding once.
- Keep normal upgrade costs unchanged in the upgrade definitions. Crosspath pricing is a separate pricing layer.

## Design intent

- Specializing in one path has no crosspath surcharge.
- Mixing paths costs extra, regardless of purchase order.
- Strong combinations remain available; they simply require more investment.
- No anvil-style prior-purchase penalty or sequencing exploit.
- The surcharge is deterministic, inspectable, and straightforward to rebalance.

## Status

**Proposed system, pending gameplay testing.** The configuration-based pricing rule is the intended anti-exploit behavior. The 10% rate is provisional and should be tuned against actual upgrade costs and tower performance.
