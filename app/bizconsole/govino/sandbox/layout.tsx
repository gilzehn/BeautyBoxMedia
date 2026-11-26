import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// Staging copy of the brand report. It carries account-level figures and is
// not the version anyone outside the team should be reading, so keep it out of
// search indexes, as the production report already is.
export const metadata: Metadata = {
  title: 'govino sandbox: figures under review | Beauty Box Media',
  description:
    'Staging copy of the govino monthly report. Figures here are being adjusted and are not the brand-facing numbers.',
  robots: { index: false, follow: false, nocache: true },
};

export default function GovinoSandboxLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
