import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Eye, HeartHandshake, ShieldCheck, Sparkles, Target, Users } from 'lucide-react';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });
  return { title: `${t('title')} — RoktoDan` };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'about' });

  const valueKeys = ['trust', 'community', 'safety', 'premium'] as const;
  const valueIcons = [ShieldCheck, Users, HeartHandshake, Sparkles] as const;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <header className="text-center">
        <h1 className="text-3xl font-bold text-charcoal sm:text-4xl">{t('title')}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-charcoal/70">
          {t('intro')}
        </p>
      </header>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        <section className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-bloodRed/10 text-bloodRed">
            <Target className="size-6" aria-hidden />
          </div>
          <h2 className="text-xl font-semibold text-charcoal">{t('missionTitle')}</h2>
          <p className="mt-3 text-sm leading-relaxed text-charcoal/70">{t('mission')}</p>
        </section>

        <section className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-healthGreen/10 text-healthGreen">
            <Eye className="size-6" aria-hidden />
          </div>
          <h2 className="text-xl font-semibold text-charcoal">{t('visionTitle')}</h2>
          <p className="mt-3 text-sm leading-relaxed text-charcoal/70">{t('vision')}</p>
        </section>
      </div>

      <section className="mt-12">
        <h2 className="text-center text-2xl font-bold text-charcoal">{t('valuesTitle')}</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {valueKeys.map((key, index) => {
            const Icon = valueIcons[index];
            return (
              <li
                key={key}
                className="flex items-start gap-4 rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-bloodRed/10 text-bloodRed">
                  <Icon className="size-5" aria-hidden />
                </div>
                <p className="text-sm leading-relaxed text-charcoal/80">{t(`values.${key}`)}</p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
