import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Shield } from 'lucide-react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'admin' });
  return { title: `${t('title')} — RoktoDan` };
}

export default async function AdminPage({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'admin' });

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <ProtectedRoute>
        <div className="rounded-2xl border border-charcoal/10 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-bloodRed/10 text-bloodRed">
            <Shield className="size-8" aria-hidden />
          </div>
          <h1 className="text-2xl font-bold text-charcoal">{t('title')}</h1>
          <p className="mt-2 text-charcoal/70">{t('description')}</p>
          <p className="mt-6 text-sm text-charcoal/50">{t('comingSoon')}</p>
        </div>
      </ProtectedRoute>
    </div>
  );
}