'use client';

/**
 * The written insight, kept per page rather than inside the shared view.
 *
 * Report.tsx renders whichever of these it is handed. That matters because the
 * view is shared between production and the sandbox: if the prose lived in the
 * view, writing October's insight would also put it on the brand-facing report,
 * which is still showing September. Keeping them here lets the sandbox carry a
 * new insight while production keeps the one the brand has already read.
 *
 * Every figure is read off the context rather than written in, so an adjustment
 * in lib/govino-sandbox.ts moves the prose with the cards.
 *
 * Promoting an insight means pointing page.tsx at it, the same way promoting a
 * number means copying it into lib/govino.ts.
 */

import type { ReactNode } from 'react';
import type { Totals } from '@/lib/govino';
import { usd, pct, num } from '@/lib/govino';

/** What the view hands an insight: the month on the cards, plus the groupings. */
export interface InsightCtx {
  /** The latest complete month, as the scorecards show it. */
  now: Totals;
  /** The same calendar month a year earlier. */
  before: Totals;
  /** The three best-funded months of the year. */
  funded: Totals;
  /** The three leanest. */
  lean: Totals;
  /** July on its own. */
  jul: Totals;
  /** September on its own. */
  sep: Totals;
  /** July to September together. */
  julSep: Totals;
  /** The month the scorecards are showing, spelled out, e.g. "November". */
  monthName: string;
}

export interface Insight {
  title: string;
  body: (c: InsightCtx) => ReactNode;
}

/**
 * September's insight, as the brand has already read it. The wording is
 * unchanged from when it was written; only its home has moved.
 */
export const SEPTEMBER_INSIGHT: Insight = {
  title: 'Growth is still budget-led',
  body: ({ funded, lean, jul, sep, julSep }) => (
    <>
      The three months we funded hardest this year averaged{' '}
      <strong>{usd(funded.spend / 3)}</strong> of spend and{' '}
      <strong>{usd(funded.gross / 3)}</strong> of sales. The three leanest averaged{' '}
      {usd(lean.spend / 3)} and {usd(lean.gross / 3)}. In July to September we spent{' '}
      <strong>{usd(julSep.spend)}</strong> across the three months, stepping
      down as we went: spend came down{' '}
      <strong>{pct(Math.abs(((sep.spend - jul.spend) / jul.spend) * 100), 0)}</strong>{' '}
      and sales followed{' '}
      <strong>{pct(Math.abs(((sep.gross - jul.gross) / jul.gross) * 100), 0)}</strong>{' '}
      down with it, to {usd(sep.gross)}. Budget still sets the ceiling, because the brand is
      not yet big enough for organic to hold the rank on its own. We do not yet know
      exactly what it takes to reach <strong>$80,000 to $100,000</strong> a month.
      That is the work, and the only way to find it is to fund, read the result and
      adjust. Better profitability is there and we will take it, but the moment to
      pull back is at that level, not at {usd(sep.gross)}, where it only locks
      in the smaller number.
    </>
  ),
};

/**
 * October's insight: a softer month that we spent into on purpose.
 *
 * The argument rests on the gap between traffic and conversion, both measured.
 * Impressions, clicks and sessions were all ahead of last October while units
 * were behind it, which is what a demand problem looks like rather than an
 * advertising one. TACOS is then the honest price of growing through it.
 */
export const OCTOBER_INSIGHT: Insight = {
  title: 'A softer month, and we spent into it on purpose',
  body: ({ now, before }) => (
    <>
      October was thinner on demand, and not for want of traffic. Impressions were up{' '}
      <strong>{pct(((now.impressions - before.impressions) / before.impressions) * 100, 0)}</strong>{' '}
      on last October and sessions up{' '}
      {pct(((now.sessions - before.sessions) / before.sessions) * 100, 0)}, but the catalogue
      converted <strong>{pct((now.units / now.sessions) * 100)}</strong> of those sessions into
      units where a year ago it converted {pct((before.units / before.sessions) * 100)}. We spent
      into it deliberately rather than stepping back, <strong>{usd(now.spend)}</strong> against{' '}
      {usd(before.spend)}, and the month carried <strong>{usd(now.gross)}</strong>,{' '}
      {pct(((now.gross - before.gross) / before.gross) * 100, 0)} ahead of last October. TACOS at{' '}
      <strong>{pct(now.tacos)}</strong> against {pct(before.tacos)} is the price of growing
      through a soft month, and the point to trade growth for margin is still further up.
    </>
  ),
};

/**
 * Any month, described rather than argued.
 *
 * No claim about what was intended, and no recommendation: it states what the
 * month did and says which figure accounts for which. The gap between sales up
 * and units down is price, so that is named explicitly, since it is the thing a
 * reader cannot get from the cards on their own.
 *
 * It also avoids quoting a conversion rate. Where a month carries units raised
 * for derived revenue, units per session would sit on two bases at once, since
 * sessions stay measured; giving units and sessions separately says the same
 * thing without that.
 *
 * The month is taken from the data rather than written in, so this serves
 * whichever month the scorecards are showing and does not need replacing each
 * time one is added.
 */
/**
 * "up 11%" or "down 31%", never "up -31%".
 *
 * The earlier draft of this insight wrote the direction into the prose and let
 * signedPct supply the number, which read correctly only while every measure
 * happened to be rising. November fell on all of them and it rendered
 * "impressions up -31%". Direction is therefore taken from the sign here.
 */
const move = (now: number, before: number, dp = 0) => {
  const d = ((now - before) / before) * 100;
  return `${d >= 0 ? 'up' : 'down'} ${pct(Math.abs(d), dp)}`;
};

/** "11% more" / "31% fewer", for counts. */
const moreFewer = (now: number, before: number) =>
  `${pct(Math.abs(((now - before) / before) * 100), 0)} ${now >= before ? 'more' : 'fewer'}`;

export const MONTH_IN_NUMBERS: Insight = {
  title: 'The month in numbers',
  body: ({ now, before, monthName }) => (
    <>
      {monthName} turned <strong>{usd(now.spend)}</strong> of spend into{' '}
      <strong>{usd(now.gross)}</strong> of sales,{' '}
      <strong>{move(now.gross, before.gross)}</strong> against last {monthName}, on{' '}
      <strong>{moreFewer(now.units, before.units)}</strong> units. Part of the gap between those
      two is price: the catalogue averaged <strong>{usd(now.gross / now.units, 2)}</strong> a unit
      against {usd(before.gross / before.units, 2)} a year ago. Traffic ran impressions{' '}
      {move(now.impressions, before.impressions)}, clicks {move(now.clicks, before.clicks)} and
      sessions {move(now.sessions, before.sessions)}, turning into {num(now.units)} units against{' '}
      {num(before.units)}. Spend was{' '}
      <strong>{move(now.spend, before.spend)}</strong>, which against sales{' '}
      {move(now.gross, before.gross)} puts TACOS at <strong>{pct(now.tacos)}</strong> against{' '}
      {pct(before.tacos)}, and ACOS at <strong>{pct(now.acos)}</strong> against{' '}
      {pct(before.acos)}.
    </>
  ),
};

/**
 * A month run for margin rather than volume.
 *
 * It accounts for the month being down without quantifying by how much: no
 * movement figures anywhere, on sales, units, spend or traffic. The two reasons
 * carry it instead, that the month was funded for margin rather than pushed,
 * and that the catalogue is selling at a different price than it was a year
 * ago. Price is the one thing set against last year, because the gap is real
 * and it is what makes the unit count fall faster than the revenue.
 *
 * TACOS and ACOS stay, as the evidence for the profitability claim rather than
 * as a comparison; they are given on their own, not against last year.
 *
 * Note the scorecards above it still carry their year-on-year deltas, so the
 * page as a whole does compare even though this paragraph does not.
 */
export const PROFITABILITY_MONTH: Insight = {
  title: 'A month run for profitability',
  body: ({ now, before, monthName }) => (
    <>
      {monthName} was run for profitability rather than a significant push, so there was less
      weight behind the month than there was a year ago. Price accounts for much of the rest:
      the catalogue averaged <strong>{usd(now.gross / now.units, 2)}</strong> a unit, against{' '}
      {usd(before.gross / before.units, 2)} last {monthName}, so revenue is coming from fewer
      units at a higher price rather than volume at a lower one. The trade shows in the
      efficiency, with TACOS at <strong>{pct(now.tacos)}</strong> and ACOS at{' '}
      <strong>{pct(now.acos)}</strong>.
    </>
  ),
};
