import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import AuthForm from '@/components/auth/AuthForm';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth' });
  return { title: `${t('registerTitle')} — RoktoDan` };
}

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'auth' });

  return (
    <section className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-charcoal">{t('registerTitle')}</h1>
        <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{t('registerSubtitle')}</p>
        <div className="mt-6">
          <AuthForm purpose="REGISTRATION" />
        </div>
        <p className="mt-5 text-sm text-charcoal/70">
          {t('haveAccount')}{' '}
          <Link href="/login" className="font-medium text-bloodRed underline-offset-4 hover:underline">
            {t('goLogin')}
          </Link>
        </p>
      </div>
    </section>
  );
}