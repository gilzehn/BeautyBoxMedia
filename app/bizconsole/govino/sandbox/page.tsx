'use client';

/**
 * Sandbox: the same report against figures under review.
 *
 * Numbers are adjusted in lib/govino-sandbox.ts, checked here, and only then
 * promoted into lib/govino.ts, which is what /bizconsole/govino shows the
 * brand. The view is shared with production, so whatever this page looks like
 * is what the brand-facing report will look like once promoted.
 */

import Report from '../Report';
import { OCTOBER_INSIGHT_PLAIN } from '../insights';
import { SANDBOX } from '@/lib/govino-sandbox';

export default function GovinoSandbox() {
  return <Report data={SANDBOX} insight={OCTOBER_INSIGHT_PLAIN} showPpc={false} />;
}
