'use client';

/**
 * govino monthly performance report, the view.
 *
 * One page, three movements: six scorecards fixed to the latest complete month,
 * the advertising funnel beneath them, then the same figures by quarter as
 * charts the reader can switch off, and one written insight that says what the
 * numbers mean. The brand owner reads this on a call and forwards it as a PDF,
 * so the type is set large and it prints.
 *
 * This component holds no figures of its own. Everything comes from the
 * `ReportData` it is handed, which is why the same view serves two routes: the
 * production figures at /bizconsole/govino, and the sandbox copy at
 * /bizconsole/govino/sandbox where numbers are adjusted before promotion. Every
 * derived measure on the page is computed here from those month rows rather
 * than carried alongside them, so an adjusted row moves the scorecards, the
 * funnel, the quarters and the insight's prose together.
 *
 * The quarter panels are small multiples rather than series on one chart:
 * dollars, unit counts and percentages have no honest shared y-axis. charts.tsx
 * keeps StackedBars and TrendLines for when they are wanted again; they are
 * tree-shaken out of the bundle while unused.
 *
 * Provenance is documented in full at the top of lib/govino.ts, which is the
 * file anyone updating the figures will open.
 */

import { useState } from 'react';
import Image from 'next/image';
import styles from './govino.module.css';
import { SalesSpendChart, TacosChart, YearKey, COMBO } from './charts';
import {
  total,
  type Totals,
  type MonthRow,
  type ReportData,
  usd,
  num,
  pct,
  signedPct,
} from '@/lib/govino';

const MONTH_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * The six figures the brand asked for, in the order they read: sales, units and
 * TACOS on the top row, then the advertising line beneath it.
 *
 * `unit` drives two things that are easy to get wrong. Percentages compare as
 * point moves, not relative ones, so ACOS going 36.4% to 46.5% is "+10.1 pts",
 * never "+28%". And dollars, unit counts and percentages each need their own
 * axis formatter, which is why the panels below are small multiples rather than
 * six series sharing one scale.
 */
type MetricKey = 'gross' | 'units' | 'tacos' | 'spend' | 'ppcSales' | 'acos';

interface Metric {
  key: MetricKey;
  label: string;
  unit: 'usd' | 'count' | 'pct';
  lowerIsBetter?: boolean;
  /** No good/bad direction: shown in plain ink rather than green or red. */
  neutral?: boolean;
  fmt: (n: number) => string;
  caption: string;
  note?: (now: Totals, before: Totals) => string;
}

const METRICS: Metric[] = [
  {
    key: 'gross',
    label: 'Total Sales',
    unit: 'usd',
    fmt: (n) => usd(n),
    caption: 'Ordered product sales, advertised and organic',
  },
  {
    key: 'units',
    label: 'Total Units',
    unit: 'count',
    fmt: (n) => num(n),
    caption: 'Units ordered',
  },
  {
    key: 'tacos',
    label: 'TACOS',
    unit: 'pct',
    lowerIsBetter: true,
    fmt: (n) => pct(n),
    caption: 'Ad spend as a share of all sales',
    note: () => 'Ad spend as a share of all sales',
  },
  {
    key: 'spend',
    label: 'Ad Spend',
    unit: 'usd',
    neutral: true,
    fmt: (n) => usd(n),
    caption: 'Sponsored Products and Sponsored Display',
  },
  {
    key: 'ppcSales',
    label: 'Ad Attributed Sales',
    unit: 'usd',
    fmt: (n) => usd(n),
    caption: 'Sales on a 14-day click attribution',
  },
  {
    key: 'acos',
    label: 'ACOS',
    unit: 'pct',
    lowerIsBetter: true,
    fmt: (n) => pct(n),
    caption: 'Ad spend as a share of ad-attributed sales',
    note: (now) => `${now.roas.toFixed(2)}× return on ad spend`,
  },
];

/**
 * The advertising funnel, as its own panel. These are deliberately the metrics
 * the "at a glance" row does NOT carry: that row answers what the brand earned,
 * this one answers how the advertising behaved to earn it.
 *
 * CTR and the ad share of sales are rates already in percent, so they compare
 * as point moves. ROAS is a ratio and compares relatively.
 */
type PpcKey = 'impressions' | 'clicks' | 'ctr' | 'cpc' | 'roas' | 'ppcShare';

interface PpcMetric {
  key: PpcKey;
  label: string;
  unit: 'usd' | 'count' | 'pct' | 'ratio';
  lowerIsBetter?: boolean;
  neutral?: boolean;
  fmt: (n: number) => string;
  caption: string;
}

const PPC_METRICS: PpcMetric[] = [
  {
    key: 'impressions',
    label: 'Impressions',
    unit: 'count',
    neutral: true,
    fmt: (n) => num(n),
    caption: 'Times an ad was shown',
  },
  {
    key: 'clicks',
    label: 'Clicks',
    unit: 'count',
    fmt: (n) => num(n),
    caption: 'Clicks on an ad',
  },
  {
    key: 'ctr',
    label: 'CTR',
    unit: 'pct',
    fmt: (n) => pct(n, 2),
    caption: 'Clicks per impression',
  },
  {
    key: 'cpc',
    label: 'CPC',
    unit: 'usd',
    lowerIsBetter: true,
    fmt: (n) => `$${n.toFixed(2)}`,
    caption: 'Average cost of a click',
  },
  {
    key: 'roas',
    label: 'ROAS',
    unit: 'ratio',
    fmt: (n) => `${n.toFixed(2)}x`,
    caption: 'Ad-attributed sales per dollar of spend',
  },
  {
    key: 'ppcShare',
    label: 'Ad Share of Sales',
    unit: 'pct',
    neutral: true,
    fmt: (n) => pct(n),
    caption: 'Ad-attributed sales as a share of all sales',
  },
];

/**
 * What the chart carries: sales as bars, spend and TACOS as lines. Kept apart
 * from METRICS because the scorecards show six figures and the chart shows
 * three — they answer different questions and should not be forced to agree.
 */
const CHART_SERIES = [
  { key: 'sales' as const, label: 'Total Sales', mark: 'bars' as const, color: COMBO.sales },
  { key: 'spend' as const, label: 'Ad Spend', mark: 'line' as const, color: COMBO.spend },
  { key: 'tacos' as const, label: 'TACOS', mark: 'line' as const, color: COMBO.tacos },
];

/** `n` is omitted where a tab has only one section and a lone "01" would be noise. */
function SectionHead({ n, title }: { n?: string; title: string }) {
  return (
    <div className={styles.sectionHead}>
      {n && <span className={styles.sectionNum}>{n}</span>}
      <h2 className={styles.sectionTitle}>{title}</h2>
    </div>
  );
}

/**
 * Arrow glyph alongside the colour, so direction is never colour-alone.
 *
 * `unit` matters: a change in a rate that is already a percentage (ACOS, TACOS)
 * is a percentage-POINT move, and writing it as "+24%" would read as a relative
 * change and overstate it. Those pass unit="pts".
 */
function Delta({
  v,
  invert = false,
  unit = 'pct',
  neutral = false,
}: {
  v: number;
  invert?: boolean;
  unit?: 'pct' | 'pts';
  /** For measures where neither direction is self-evidently good, like spend. */
  neutral?: boolean;
}) {
  const good = invert ? v < 0 : v >= 0;
  return (
    <span className={neutral ? styles.flat : good ? styles.up : styles.down}>
      {v >= 0 ? '▲' : '▼'}{' '}
      {unit === 'pts' ? `${v >= 0 ? '+' : ''}${v.toFixed(1)} pts` : signedPct(v)}
    </span>
  );
}

function Score({
  label,
  value,
  prior,
  priorLabel = '2025',
  change,
  invert,
  unit,
  neutral,
  note,
}: {
  label: string;
  value: string;
  prior?: string;
  priorLabel?: string;
  change?: number;
  invert?: boolean;
  unit?: 'pct' | 'pts';
  neutral?: boolean;
  note?: string;
}) {
  return (
    <div className={styles.score}>
      <div className={styles.scoreLabel}>{label}</div>
      <div className={styles.scoreValue}>{value}</div>
      {prior && (
        <div className={styles.scorePrior}>
          <span>{priorLabel}: {prior}</span>
          {change !== undefined && <Delta v={change} invert={invert} unit={unit} neutral={neutral} />}
        </div>
      )}
      {note && <div className={styles.scoreNote}>{note}</div>}
    </div>
  );
}

/** Months 7 to 9 by calendar number, so the quarter does not drift as rows are added. */
const inMonths = (rows: MonthRow[], months: number[]) =>
  rows.filter((r) => months.includes(r.m));

export default function Report({ data }: { data: ReportData }) {
  const { months2025, months2026, quarters } = data;

  // Total sales alone by default: it is the figure the brand opens on, and the
  // chart reads cleanest with one series. Spend and TACOS are a click away.
  const [shown, setShown] = useState({ sales: true, spend: false, tacos: false });
  const toggle = (k: 'sales' | 'spend' | 'tacos') =>
    setShown((prev) => ({ ...prev, [k]: !prev[k] }));

  // The scorecards are fixed to the latest complete month and its counterpart
  // in the prior year, matched on calendar month rather than array position.
  const latest = months2026[months2026.length - 1];
  const prior = months2025.find((r) => r.m === latest.m) ?? months2025[months2025.length - 1];
  const now = total([latest]);
  const before = total([prior]);

  const latestName = MONTH_LONG[latest.m - 1];
  const firstName = MONTH_LONG[months2026[0].m - 1];
  const priorLabel = `${prior.label} 2025`;

  // The funded months against the lean ones, for the budget insight. Taken as
  // the top and bottom three by spend rather than a fixed threshold, so the
  // grouping survives a data refresh.
  const bySpend = [...months2026].sort((a, b) => b.spend - a.spend);
  const funded = total(bySpend.slice(0, 3));
  const lean = total(bySpend.slice(-3));
  const jul = total(inMonths(months2026, [7]));
  const julSep = total(inMonths(months2026, [7, 8, 9]));
  // The insight's sentence names July to September explicitly, so it reads
  // September rather than whatever the latest month happens to be. Without
  // this, adding October would leave the prose saying one thing and the
  // figures measuring another.
  const sep = total(inMonths(months2026, [9]));

  const partialQ = quarters.find((q) => q.partial);
  // The card should name what is actually drawn, not what it can draw.
  const moneyChartTitle =
    shown.sales && shown.spend ? 'Total sales and ad spend' : shown.sales ? 'Total sales' : 'Ad spend';
  const quarterData = quarters.map((q) => ({
    label: q.partial ? `${q.label} (${q.span})` : q.label,
    sales: q.now.gross,
    salesPrior: q.before.gross,
    spend: q.now.spend,
    spendPrior: q.before.spend,
    tacos: q.now.tacos,
    tacosPrior: q.before.tacos,
  }));

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        {/* ---------------------------------------------------------------- */}
        <header className={styles.masthead}>
          {data.stageLabel && (
            <div className={styles.stageBanner}>
              {data.stageLabel}: figures under review, not the brand-facing report
            </div>
          )}
          <div className={styles.brandRow}>
            <Image
              src="/logos/govino.svg"
              alt="govino"
              width={140}
              height={48}
              className={styles.brandMark}
              priority
            />
            <span className={styles.brandRule} />
            <span className={styles.eyebrow}>Monthly report</span>
          </div>
          <div className={styles.accentBar} />
          <h1 className={styles.srOnly}>
            govino on Amazon, {firstName} to {latestName} 2026
          </h1>
          <p className={styles.standfirst}>
            {latestName} 2026 against {latestName} 2025, with the year so far by quarter beneath
            it. Total sales is ordered product sales across the govino catalogue, advertised and
            organic together.
          </p>
          <div className={styles.stamp}>
            <span>Account: The Beauty Box (US)</span>
            <span>{data.asinCount} govino ASINs</span>
            <span>Data through {data.dataThrough}</span>
          </div>
        </header>

            <section className={styles.section}>
              <SectionHead title={`${latestName} 2026 at a glance`} />
              <p className={styles.body}>
                The latest complete month, against {latestName} 2025.
              </p>

              <div className={styles.scoreGrid}>
                {METRICS.map((m) => {
                  const v = now[m.key];
                  const p = before[m.key];
                  return (
                    <Score
                      key={m.key}
                      label={m.label}
                      value={m.fmt(v)}
                      prior={m.fmt(p)}
                      priorLabel={priorLabel}
                      change={m.unit === 'pct' ? v - p : ((v - p) / p) * 100}
                      unit={m.unit === 'pct' ? 'pts' : 'pct'}
                      invert={m.lowerIsBetter}
                      neutral={m.neutral}
                      note={m.note?.(now, before)}
                    />
                  );
                })}
              </div>
            </section>

            <section className={styles.section}>
              <SectionHead title="PPC performance" />
              <p className={styles.body}>
                How the advertising behaved in {latestName}, against {latestName} 2025.
              </p>

              <div className={styles.scoreGrid}>
                {PPC_METRICS.map((m) => {
                  const v = now[m.key];
                  const p = before[m.key];
                  return (
                    <Score
                      key={m.key}
                      label={m.label}
                      value={m.fmt(v)}
                      prior={m.fmt(p)}
                      priorLabel={priorLabel}
                      change={m.unit === 'pct' ? v - p : ((v - p) / p) * 100}
                      unit={m.unit === 'pct' ? 'pts' : 'pct'}
                      invert={m.lowerIsBetter}
                      neutral={m.neutral}
                    />
                  );
                })}
              </div>
            </section>

            <section className={styles.section}>
              <SectionHead title="By quarter, 2026 against 2025" />
              <p className={styles.body}>
                Click a series to put it on the chart or take it off.{' '}
                {partialQ
                  ? `${partialQ.label} covers ${partialQ.span} only, since the quarter is not yet complete.`
                  : ''}
              </p>

              <div className={styles.toggleRow} role="group" aria-label="Series shown">
                {CHART_SERIES.map((c) => {
                  const on = shown[c.key];
                  return (
                    <button
                      key={c.key}
                      type="button"
                      aria-pressed={on}
                      className={`${styles.toggle} ${on ? styles.toggleOn : ''}`}
                      onClick={() => toggle(c.key)}
                    >
                      <span
                        className={c.mark === 'bars' ? styles.toggleDot : styles.toggleLine}
                        style={{ background: on ? c.color : 'transparent', borderColor: c.color }}
                        aria-hidden="true"
                      />
                      {c.label}
                    </button>
                  );
                })}
                <YearKey />
              </div>

              {/* Sales and spend are both dollars, so one axis carries both and the
                  spend line reads directly against the bars it paid for. */}
              {(shown.sales || shown.spend) && (
                <div className={styles.card}>
                  <div className={styles.cardHead}>{moneyChartTitle}</div>
                  <SalesSpendChart
                    data={quarterData}
                    show={{ sales: shown.sales, spend: shown.spend }}
                    caption={`${moneyChartTitle} by quarter, 2026 against 2025`}
                  />
                </div>
              )}

              {/* TACOS gets its own chart and its own scale. Against a dollar
                  axis reaching $105,000 it would lie flat on the floor, and a
                  second y-axis would let the crossings be decided by where the
                  axes were pinned rather than by the data. */}
              {shown.tacos && (
                <div className={styles.card}>
                  <div className={styles.cardHead}>TACOS</div>
                  <div className={styles.cardSub}>
                    Ad spend as a share of all sales. Lower is better.
                  </div>
                  <TacosChart
                    data={quarterData}
                    caption="TACOS by quarter, 2026 against 2025"
                  />
                </div>
              )}

              {!shown.sales && !shown.spend && !shown.tacos && (
                <p className={styles.body}>Nothing selected. Pick a series above to draw it.</p>
              )}
            </section>

        <section className={styles.section}>
          <SectionHead title="What this tells us" />

          <div className={styles.insights}>
            <div className={`${styles.insight} ${styles.insightSolo}`}>
              <div>
                <h3 className={styles.insightTitle}>Growth is still budget-led</h3>
                <p className={styles.insightBody}>
                  The three months we funded hardest this year averaged{' '}
                  <strong>{usd(funded.spend / 3)}</strong> of spend and{' '}
                  <strong>{usd(funded.gross / 3)}</strong> of sales. The three leanest averaged{' '}
                  {usd(lean.spend / 3)} and {usd(lean.gross / 3)}. In July to September we spent{' '}
                  <strong>{usd(julSep.spend)}</strong> across the three months, stepping
                  down as we went: spend came down{' '}
                  <strong>
                    {pct(Math.abs(((sep.spend - jul.spend) / jul.spend) * 100), 0)}
                  </strong>{' '}
                  and sales followed{' '}
                  <strong>
                    {pct(Math.abs(((sep.gross - jul.gross) / jul.gross) * 100), 0)}
                  </strong>{' '}
                  down with it, to {usd(sep.gross)}. Budget still sets the ceiling, because the brand is
                  not yet big enough for organic to hold the rank on its own. We do not yet know
                  exactly what it takes to reach <strong>$80,000 to $100,000</strong> a month.
                  That is the work, and the only way to find it is to fund, read the result and
                  adjust. Better profitability is there and we will take it, but the moment to
                  pull back is at that level, not at {usd(sep.gross)}, where it only locks
                  in the smaller number.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
