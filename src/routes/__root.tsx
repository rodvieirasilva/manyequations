import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRootRoute, Link, Outlet } from '@tanstack/react-router';
import { AuthProvider } from '@/hooks/useAuth';
import { LocaleProvider } from '@/hooks/useLocale';
import { useLocale } from '@/lib/i18n';
import { ThemeProvider } from '@/hooks/useTheme';
import { ToastProvider } from '@/components/Toast';
import { Layout } from '@/components/Layout';
import { WebMcpBridge } from '@/components/WebMcpBridge';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function NotFoundView() {
  const { t } = useLocale();
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
        404
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{t.pageNotFound}</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{t.pageNotFoundHint}</p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
      >
        {t.backToHome}
      </Link>
    </div>
  );
}

export const Route = createRootRoute({
  component: () => (
    <QueryClientProvider client={queryClient}>
      <LocaleProvider>
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>
              <WebMcpBridge />
              <Layout>
                <Outlet />
              </Layout>
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </LocaleProvider>
    </QueryClientProvider>
  ),
  notFoundComponent: NotFoundView,
});
