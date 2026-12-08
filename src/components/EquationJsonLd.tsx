import { useMemo } from 'react';
import type { Equation } from '@/types/equation';
import { equationToJsonLd } from '@/lib/export-ai';
import { useLocale } from '@/lib/i18n';

export function EquationJsonLd({ equation }: { equation: Equation }) {
  const { locale } = useLocale();
  const json = useMemo(() => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    return JSON.stringify(equationToJsonLd(equation, url, locale));
  }, [equation, locale]);

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
