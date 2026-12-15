import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import RoktoDanLogo from '@/components/brand/RoktoDanLogo';

export default function Footer() {
  const t = useTranslations('footer');
  const nav = useTranslations('nav');
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-charcoal/10 bg-charcoal text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <RoktoDanLogo variant="light" />
          <p className="mt-4 text-sm leading-relaxed text-white/80">{t('description')}</p>
          <p className="mt-2 text-sm font-medium text-white">{t('tagline')}</p>
        </div>

        <nav aria-label="Footer">
          <h3 className="text-sm font-semibold tracking-wide text-white/90">RoktoDan</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/" className="text-white/80 hover:text-white">{nav('home')}</Link></li>
            <li><Link href="/about" className="text-white/80 hover:text-white">{nav('about')}</Link></li>
            <li><Link href="/login" className="text-white/80 hover:text-white">{nav('login')}</Link></li>
            <li><Link href="/register" className="text-white/80 hover:text-white">{nav('register')}</Link></li>
            <li><Link href="/dashboard" className="text-white/80 hover:text-white">{nav('dashboard')}</Link></li>
          </ul>
        </nav>

        <div>
          <h3 className="text-sm font-semibold tracking-wide text-white/90">{t('contactTitle')}</h3>
          <p className="mt-3 text-sm leading-relaxed text-white/80">{t('contactPlaceholder')}</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-4 text-center text-xs text-white/60 sm:px-6 lg:px-8">
          © {year} RoktoDan. {t('rights')}
        </p>
      </div>
    </footer>
  );
}
