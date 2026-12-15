import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Suspense } from 'react';
import RoktoDanLogo from '@/components/brand/RoktoDanLogo';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import { LoadingState } from '@/components/ui/states';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'dashboard' });
  return { title: `${t('title')} — RoktoDan` };
}

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'nav' });

  return (
    <div className="min-h-screen bg-careCream font-hind-siliguri">
      <ProtectedRoute>
        <div className="flex min-h-screen">
          <aside
            className="hidden w-64 border-r border-charcoal/10 bg-white md:block"
            role="navigation"
            aria-label={t('dashboard')}
          >
            <div className="flex h-16 items-center justify-center border-b border-charcoal/10">
              <RoktoDanLogo showWordmark={true} />
            </div>
            <div className="p-4">
              <DashboardSidebar />
            </div>
          </aside>
          <div className="flex flex-1 flex-col">
            <header className="sticky top-0 z-10 border-b border-charcoal/10 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
              <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <DashboardHeader />
              </div>
            </header>
            <div className="flex-1">
              <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <Suspense fallback={<LoadingState />}>
                  {children}
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    </div>
  );
}