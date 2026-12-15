import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import {
  BellRing,
  Clock3,
  Droplets,
  HandHeart,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'brand' });
  return { title: `${t('name')} — ${t('tagline')}` };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home' });
  const tc = await getTranslations({ locale, namespace: 'common' });

  const featureKeys = ['findDonors', 'requestBlood', 'becomeDonor', 'trackHistory', 'getAlerts'] as const;
  const featureIcons = [MapPin, Droplets, HandHeart, Clock3, BellRing] as const;
  const trustIcons = [ShieldCheck, Users, HandHeart] as const;
  const trustKeys = ['verified', 'privacy', 'community'] as const;
  const missionKeys = ['nationwide', 'hospitals', 'youth'] as const;

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-b from-careCream to-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-bloodRed">
              {t('heroSubtitleEn')}
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-tight text-charcoal sm:text-5xl">
              {t('heroTitle')}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-charcoal/70 sm:text-lg">
              {t('heroDescription')}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-bloodRed px-8 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-bloodRed/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodRed focus-visible:ring-offset-2 sm:w-auto"
              >
                {t('secondaryCta')}
              </Link>
              <a
                href="#services"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-charcoal/20 bg-white px-8 py-3 text-base font-semibold text-charcoal transition hover:border-bloodRed hover:text-bloodRed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodRed focus-visible:ring-offset-2 sm:w-auto"
              >
                {t('primaryCta')}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-charcoal">{t('featuresTitle')}</h2>
            <p className="mt-3 text-base leading-relaxed text-charcoal/70">{t('featuresSubtitle')}</p>
          </div>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featureKeys.map((key, index) => {
              const Icon = featureIcons[index];
              const isAvailable = key === 'becomeDonor';
              return (
                <li
                  key={key}
                  className="flex flex-col rounded-2xl border border-charcoal/10 bg-careCream p-6 shadow-sm"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-bloodRed/10 text-bloodRed">
                    <Icon className="size-6" aria-hidden />
                  </div>
                  <h3 className="text-lg font-semibold text-charcoal">
                    {t(`features.${key}.title`)}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal/70">
                    {t(`features.${key}.description`)}
                  </p>
                  <div className="mt-5">
                    {isAvailable ? (
                      <Link
                        href="/register"
                        className="inline-flex min-h-[44px] items-center rounded-full bg-healthGreen px-5 py-2 text-sm font-semibold text-white transition hover:bg-healthGreen/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-healthGreen focus-visible:ring-offset-2"
                      >
                        {t('secondaryCta')}
                      </Link>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-charcoal/5 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-charcoal/60">
                        {tc('comingSoon')}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Trust */}
      <section className="bg-careCream py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-charcoal">{t('trustTitle')}</h2>
            <p className="mt-3 text-base leading-relaxed text-charcoal/70">{t('trustDescription')}</p>
          </div>
          <ul className="mt-10 grid gap-6 sm:grid-cols-3">
            {trustKeys.map((key, index) => {
              const Icon = trustIcons[index];
              return (
                <li
                  key={key}
                  className="rounded-2xl border border-charcoal/10 bg-white p-6 text-center shadow-sm"
                >
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-healthGreen/10 text-healthGreen">
                    <Icon className="size-6" aria-hidden />
                  </div>
                  <p className="text-sm font-medium leading-relaxed text-charcoal">{t(`trustPoints.${key}`)}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Mission */}
      <section className="bg-healthGreen py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold">{t('missionTitle')}</h2>
            <p className="mt-4 text-base leading-relaxed text-white/85">{t('missionDescription')}</p>
          </div>
          <ul className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
            {missionKeys.map((key) => (
              <li
                key={key}
                className="rounded-2xl bg-white/10 px-5 py-4 text-center text-sm font-medium leading-relaxed"
              >
                {t(`missionPoints.${key}`)}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
