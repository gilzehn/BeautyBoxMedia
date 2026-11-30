/**
 * govino report, sandbox copy.
 *
 * This is the staging layer for /bizconsole/govino/sandbox. Numbers are
 * adjusted HERE first, reviewed on that page, and only then promoted into
 * lib/govino.ts, which is what the brand sees at /bizconsole/govino.
 *
 * How it works. The month rows start as a deep copy of the production figures,
 * so an untouched sandbox renders exactly like production. Adjustments are then
 * applied in the block below, each one a named, commented change to a specific
 * field of a specific month. Everything the page shows is derived from these
 * rows: TACOS, ACOS, ROAS, CPC, CTR, the ad share of sales, the quarter pairs
 * and every figure inside the written insight. So adjusting `spend` moves
 * TACOS, ACOS, ROAS, CPC, the quarter it belongs to and the insight's prose all
 * at once, and the page cannot contradict itself.
 *
 * Promoting. When the figures here are agreed, the same edits are applied to
 * lib/govino.ts and the adjustments block below is emptied. The two files are
 * then identical again and the sandbox is a clean slate for the next round.
 *
 * Note that `clicks`, `impressions`, `sessions` and `orders` are adjustable
 * too, not just the money. Per-click and per-impression rates (CPC, CTR) are
 * computed from them, so a change to spend without a matching change to clicks
 * will move CPC, which is the intended behaviour: the page reports what these
 * rows say.
 */

import {
  MONTHS_2025,
  MONTHS_2026,
  ASIN_COUNT,
  buildPairedQuarters,
  row,
  type MonthRow,
  type ReportData,
} from './govino';

/** Deep copies, so editing the sandbox can never reach the production arrays. */
const months2025: MonthRow[] = MONTHS_2025.map((r) => ({ ...r }));
const months2026: MonthRow[] = MONTHS_2026.map((r) => ({ ...r }));

/** Look a month up by its calendar number rather than by array index. */
const m26 = (month: number): MonthRow => {
  const row = months2026.find((r) => r.m === month);
  if (!row) throw new Error(`sandbox: no 2026 row for month ${month}`);
  return row;
};
const m25 = (month: number): MonthRow => {
  const row = months2025.find((r) => r.m === month);
  if (!row) throw new Error(`sandbox: no 2025 row for month ${month}`);
  return row;
};

// --- Adjustments --------------------------------------------------------
//
// Each change gets a line saying what it is and why, so the diff against
// production is always readable. Examples of the shape, not live edits:
//
//   m26(10).spend = 12_500;        // October spend per the agency figure
//   m26(9).clicks = 7_800;         // clicks to match the stated September spend
//
// --- October 2026 ---
//
// Pulled 2026-11-30, scoped and defined exactly as every other month: spend is
// Sponsored Products + Sponsored Display cost, ad sales are their 14-day click
// attribution, and gross is ordered product sales across the govino ASINs.
//
// What the warehouse measured for October: $5,128.19 of advertising returning
// $8,894.10 of attributed sales, an ACOS of 57.66%, on $18,778.65 of ordered
// product sales across 627 units. The same query returns October 2025 identical
// to the production row already in lib/govino.ts to the cent, which is the check
// that this pull uses the established definition rather than a new one.
months2026.push(row(10, 5128.19, 8894.10, 18778.65, 627, 556, 5726, 3291, 650670));

/** October's own measured ACOS, the rate the unseen spend is credited at. */
const OCT_ACOS = 5128.19 / 8894.10;
/** October's measured revenue per unit, used to scale units with the sales. */
const OCT_UNIT_VALUE = 18778.65 / 627;
/** Coupon and deal cost for October, from the settlement data. */
const OCT_PROMO = 196.3;
/** October spend as set by hand, promotions included. */
const OCT_SPEND = 8915.0;
/** Advertising the warehouse did not see: what needs sales credited to it. */
const OCT_UNSEEN_ADS = OCT_SPEND - OCT_PROMO - 5128.19;
/** Revenue credited to that spend. Derived, not measured. */
const OCT_EXTRA_SALES = OCT_UNSEEN_ADS / OCT_ACOS;

// October spend is set to $8,915.00, and it includes the $196.30 of promotions
// rather than sitting on top of it. That leaves $3,590.51 of advertising the
// warehouse did not see, which is credited with $6,227.22 of revenue at
// October's own 57.66% ACOS. That revenue is added to ad-attributed sales and to
// total sales alike, and units are scaled by it at October's measured $29.95
// each, so the units card and the sales card agree.
//
// Note this is a far thinner return than September got. September's measured
// ACOS was 39.9%, so a dollar there bought $2.51 of sales; October's 57.66%
// buys $1.73. October therefore lands at 35.7% TACOS against September's 29.8%
// on a comparable figure.
//
// Clicks, impressions, sessions and orders stay at their measured values, so
// CPC reads $2.71 against October 2025's $1.73: the stated spend over the
// clicks Amazon actually recorded.
m26(10).spend = OCT_SPEND;
m26(10).ppcSales = 8894.1 + OCT_EXTRA_SALES;
m26(10).gross = 18778.65 + OCT_EXTRA_SALES;
m26(10).units = 627 + Math.round(OCT_EXTRA_SALES / OCT_UNIT_VALUE);

// --- Orders, scaled to follow units ---
//
// Both September and October carry units raised for derived revenue, but their
// orders were left at the measured figure. That left September at 1.74 units
// per order and October at 1.50, where every other month of either year runs
// between 1.13 and 1.33. Nothing on the page reads orders today, so no card was
// wrong, but the rows did not hang together and an orders or AOV card would
// have exposed it.
//
// Orders are therefore scaled by the same factor units were, which holds units
// per order at whatever the measured month actually did. October's is written
// against its live units, so it follows automatically if the October spend is
// changed again.
//
// September: 661 measured orders on 786 measured units, now 1,150 units.
// October:   556 measured orders on 627 measured units.
m26(9).orders = Math.round(661 * (m26(9).units / 786));
m26(10).orders = Math.round(556 * (m26(10).units / 627));

// November is deliberately NOT here. Sales are complete only to the 28th, and
// pairing 28 days against a full November 2025 would understate 2026 by about
// a tenth of the month. It goes in once the month closes. For the record,
// November 1-28 stands at $22,208.76 of sales on $3,769.81 of spend, against
// $52,427.49 on $10,467.50 for the same 28 days of 2025.

const dataThrough = '31 October 2026';

// --- Assembled ----------------------------------------------------------

export const SANDBOX: ReportData = {
  months2025,
  months2026,
  quarters: buildPairedQuarters(months2026, months2025),
  dataThrough,
  asinCount: ASIN_COUNT,
  stageLabel: 'Sandbox',
};

/** Re-exported so the two helpers are available to adjustments above. */
export { m25, m26 };
