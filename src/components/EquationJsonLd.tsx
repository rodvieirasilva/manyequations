import { useMemo } from 'react';
import type { Equation } from '@/types/equation';
import { equationToJsonLd } from '@/lib/export-ai';

export function EquationJsonLd({ equation }: { equation: Equation }) {
  const json = useMemo(() => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    return JSON.stringify(equationToJsonLd(equation, url));
  }, [equation]);

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
