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
import { usd, pct } from '@/lib/govino';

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
      Demand was thinner in October, and it was not for want of traffic. We put more in
      front of the catalogue than a year ago, not less: impressions up{' '}
      <strong>{pct(((now.impressions - before.impressions) / before.impressions) * 100, 0)}</strong>,
      clicks up {pct(((now.clicks - before.clicks) / before.clicks) * 100, 0)} and sessions up{' '}
      {pct(((now.sessions - before.sessions) / before.sessions) * 100, 0)}. What changed is what
      that traffic did once it arrived. The catalogue converted{' '}
      <strong>{pct((now.units / now.sessions) * 100)}</strong> of its sessions into units, where
      last October it converted {pct((before.units / before.sessions) * 100)}.
      {' '}
      We pushed into that deliberately rather than stepping back, spending{' '}
      <strong>{usd(now.spend)}</strong> against {usd(before.spend)}, to find out what the month
      would carry. It carried <strong>{usd(now.gross)}</strong>, which is{' '}
      {pct(((now.gross - before.gross) / before.gross) * 100, 0)} ahead of last October, and the
      price of it is in TACOS at <strong>{pct(now.tacos)}</strong> against {pct(before.tacos)}.
      {' '}
      That is the trade working as described. A soft month costs more to grow through, and the
      measure that tells us so is TACOS rather than sales. It is also the information we were
      buying: we would rather know what October holds at this level than estimate it, and
      nothing here changes where the point to trade growth for margin sits. It is still
      further up.
    </>
  ),
};
