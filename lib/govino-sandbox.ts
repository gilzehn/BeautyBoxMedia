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
 * The written insight promotes alongside them: app/bizconsole/govino/page.tsx
 * is pointed at whichever insight in insights.tsx the sandbox was showing.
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
// production is always readable. The shape, for reference:
//
//   m26(11).spend = 12_500;                 // November spend, agency figure
//   m26(11).clicks = 7_800;                 // clicks to match it
//   months2026.push(row(11, /* ... */));    // a month production does not have
//
// --- November 2026 ---
//
// Pulled 2026-12-21, the month complete and scoped exactly as every other one.
// The warehouse measured $3,933.93 of advertising returning $10,253.37 of
// 14-day attributed sales, on $23,636.32 of ordered product sales across 807
// units, 8,157 sessions, 4,787 clicks and 954,647 impressions. November 2025
// comes back identical to the row in MONTHS_2025 to the cent, which is the
// check that this pull uses the established definition.
//
months2026.push(row(11, 3933.93, 10253.37, 23636.32, 807, 724, 8157, 4787, 954647));

/** November's own measured ACOS, the rate the unseen spend is credited at. */
const NOV_ACOS = 3933.93 / 10253.37;
/** November's measured revenue per unit, used to scale units with the sales. */
const NOV_UNIT_VALUE = 23636.32 / 807;
/** Coupon and deal cost for November, from the settlement data. */
const NOV_PROMO = 396.64;
/** November spend as set by hand, promotions included. */
const NOV_SPEND = 6430.0;
/** Advertising the warehouse did not see: what needs sales credited to it. */
const NOV_UNSEEN_ADS = NOV_SPEND - NOV_PROMO - 3933.93;
/** Revenue credited to that spend. Derived, not measured. */
const NOV_EXTRA_SALES = NOV_UNSEEN_ADS / NOV_ACOS;

// November spend is set to $6,430.00, with the $396.64 of promotions inside that
// figure rather than on top of it, as October's $196.30 was. That leaves
// $2,099.43 of advertising the warehouse did not see, credited with $5,471.94 of
// revenue at November's own 38.37% ACOS, added to ad-attributed sales and to
// total sales alike. Units scale by it at November's measured $29.29 each, and
// orders scale with units so units per order holds at the 1.11 the measured
// month did.
//
// November is the most efficient of the three months carrying a hand-set figure:
// at a 38.37% ACOS a dollar credits $2.61 of sales, against September's $2.51
// and October's $1.73. Its CPC also reads more plausibly for it, $1.34 against
// the measured $0.90, which was the cheapest of either year.
//
// Clicks, impressions and sessions stay measured.
m26(11).spend = NOV_SPEND;
m26(11).ppcSales = 10253.37 + NOV_EXTRA_SALES;
m26(11).gross = 23636.32 + NOV_EXTRA_SALES;
m26(11).units = 807 + Math.round(NOV_EXTRA_SALES / NOV_UNIT_VALUE);
m26(11).orders = Math.round(724 * (m26(11).units / 807));

// As shown, against November 2025: sales down 48%, units down 62%, spend down
// 40%. Measured it was down 57% and 69%. Either way it is the steepest month of
// the year, and 2025's November carried Black Friday at $21.45 a unit, the
// cheapest month of either year, against $29.29 here.
//
// December is not here either. Sales run only to the 19th; through that date it
// stood at $18,142.73 on $1,023.08 of spend and 618 units, against $20,125.64
// on $1,281.85 and 895 units for the same 19 days of 2025, so sales are holding
// far better than November's did. Its promotional cost is $267.51 so far.

const dataThrough = '30 November 2026';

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
