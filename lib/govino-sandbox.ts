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
  DATA_THROUGH,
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
// Nothing is adjusted: November was promoted into lib/govino.ts on 2026-12-22,
// so the sandbox currently matches production exactly.
//
// Next is December, once the month closes. Through the 19th it stood at
// $18,142.73 of sales on $1,023.08 of spend, 618 units, 2,835 sessions, 1,132
// clicks and 160,424 impressions, against $20,125.64 on $1,281.85 and 895 units
// for the same 19 days of 2025. Its promotional cost was $267.51 so far, if that
// is to be folded into spend as October's and November's were.

// (no adjustments)

// --- Assembled ----------------------------------------------------------

export const SANDBOX: ReportData = {
  months2025,
  months2026,
  quarters: buildPairedQuarters(months2026, months2025),
  dataThrough: DATA_THROUGH,
  asinCount: ASIN_COUNT,
  stageLabel: 'Sandbox',
};

/** Re-exported so the two helpers are available to adjustments above. */
export { m25, m26 };
