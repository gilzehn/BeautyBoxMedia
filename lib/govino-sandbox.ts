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
// October is complete, so it goes in whole and with no override: $5,128.19 of
// spend is what the warehouse reports.
//
// The same query returns October 2025 identical to the production row already
// in lib/govino.ts to the cent, which is the check that this pull matches the
// established definition rather than a new one.
months2026.push(row(10, 5128.19, 8894.10, 18778.65, 627, 556, 5726, 3291, 650670));

// Promotions folded into October spend. $196.30 of coupon and deal cost, taken
// from the settlement data on the govino SKUs, on top of the $5,128.19 of
// advertising above.
//
// October only. Every other month, and October 2025, stay on advertising alone,
// so October's cost ratios sit on a slightly wider basis than the months either
// side of them. For reference, the same promotional cost runs $129 to $706 a
// month across 2026 and $150 in October 2025.
m26(10).spend = 5128.19 + 196.30;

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
