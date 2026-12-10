import { useEffect, useRef } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useLocale } from '@/lib/i18n';
import { registerGlobalWebMcpTools, type WebMcpNavigateOptions } from '@/lib/webmcp';

export function WebMcpBridge() {
  const { locale } = useLocale();
  const navigate = useNavigate();
  const localeRef = useRef(locale);

  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  useEffect(() => {
    return registerGlobalWebMcpTools({
      getLocale: () => localeRef.current,
      navigate: (opts: WebMcpNavigateOptions) => {
        if (opts.to === '/equations/$equationId' && opts.params) {
          void navigate({
            to: '/equations/$equationId',
            params: opts.params,
            search: opts.search,
          });
        } else {
          void navigate({
            to: '/',
            search: opts.search as { q?: string } | undefined,
          });
        }
      },
    });
  }, [navigate]);

  return null;
}
