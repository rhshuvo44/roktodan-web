import { Suspense } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import VerifyOtpForm from '@/components/auth/VerifyOtpForm';
import { LoadingState } from '@/components/ui/states';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth' });
  return { title: `${t('verifyTitle')} — RoktoDan` };
}

export default async function VerifyOtpPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }> | { locale: string };
  searchParams: Promise<{ phone?: string; purpose?: string }> | { phone?: string; purpose?: string };
}) {
  const [{ locale }, resolvedSearch] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'auth' });

  return (
    <section className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-charcoal">{t('verifyTitle')}</h1>
        <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{t('verifySubtitle')}</p>
        <div className="mt-6">
          <Suspense fallback={<LoadingState />}>
            <VerifyOtpForm phoneParam={resolvedSearch.phone} purposeParam={resolvedSearch.purpose} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}