'use client';

/**
 * Production: the figures the brand sees.
 *
 * The view lives in Report.tsx and the numbers in lib/govino.ts. This file only
 * joins them, so that the sandbox at ./sandbox can render the same view against
 * adjusted figures. Changes land in the sandbox first and are promoted into
 * lib/govino.ts once agreed; nothing here should need editing to do that.
 */

import Report from './Report';
import { PROFITABILITY_MONTH } from './insights';
import { PRODUCTION } from '@/lib/govino';

export default function GovinoReport() {
  return <Report data={PRODUCTION} insight={PROFITABILITY_MONTH} />;
}
