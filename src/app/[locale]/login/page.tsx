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
  return { title: `${t('loginTitle')} — RoktoDan` };
}

export default async function LoginPage({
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
        <h1 className="text-2xl font-bold text-charcoal">{t('loginTitle')}</h1>
        <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{t('loginSubtitle')}</p>
        <div className="mt-6">
          <AuthForm purpose="LOGIN" />
        </div>
        <p className="mt-5 text-sm text-charcoal/70">
          {t('noAccount')}{' '}
          <Link href="/register" className="font-medium text-bloodRed underline-offset-4 hover:underline">
            {t('goRegister')}
          </Link>
        </p>
      </div>
    </section>
  );
}