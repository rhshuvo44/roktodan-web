import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'settings' });
  return { title: `${t('title')} — RoktoDan` };
}

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'settings' });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-charcoal">{t('title')}</h1>
      <section className="rounded-xl border border-charcoal/10 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-charcoal">{t('language')}</h2>
        <p className="mt-2 text-sm text-charcoal/70">{t('languageDesc')}</p>
        <div className="mt-4" aria-label={t('language')}>
          <span className="text-sm text-charcoal/70">{t('comingSoon')}</span>
        </div>
      </section>
      <section className="mt-6 rounded-xl border border-charcoal/10 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-charcoal">{t('notifications')}</h2>
        <p className="mt-2 text-sm text-charcoal/70">{t('notificationsDesc')}</p>
        <div className="mt-4" aria-label={t('notifications')}>
          <span className="text-sm text-charcoal/70">{t('comingSoon')}</span>
        </div>
      </section>
      <section className="mt-6 rounded-xl border border-charcoal/10 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-charcoal">{t('privacy')}</h2>
        <p className="mt-2 text-sm text-charcoal/70">{t('privacyDesc')}</p>
        <div className="mt-4" aria-label={t('privacy')}>
          <span className="text-sm text-charcoal/70">{t('comingSoon')}</span>
        </div>
      </section>
      <section className="mt-6 rounded-xl border border-charcoal/10 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-charcoal">{t('dangerZone')}</h2>
        <p className="mt-2 text-sm text-charcoal/70">{t('dangerZoneDesc')}</p>
        <div className="mt-4" aria-label={t('dangerZone')}>
          <span className="text-sm text-charcoal/70">{t('comingSoon')}</span>
        </div>
      </section>
    </div>
  );
}