import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Suspense } from 'react';
import ProfileForm from '@/components/dashboard/ProfileForm';
import { LoadingState } from '@/components/ui/states';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'dashboard' });
  return { title: `${t('profile')} — RoktoDan` };
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'dashboard' });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-charcoal">{t('profile')}</h1>
      <Suspense fallback={<LoadingState label={t('loading')} />}>
        <ProfileForm />
      </Suspense>
    </div>
  );
}