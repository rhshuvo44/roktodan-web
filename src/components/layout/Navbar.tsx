'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { Menu, X } from 'lucide-react';
import RoktoDanLogo from '@/components/brand/RoktoDanLogo';
import LanguageSwitcher from './LanguageSwitcher';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = [
    { href: '/', label: t('home') },
    { href: '/about', label: t('about') },
    { href: '/login', label: t('login') },
    { href: '/register', label: t('register') },
  ] as const;

  const linkClass = (href: string) =>
    cn(
      'inline-flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium transition-colors hover:bg-careCream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodRed',
      pathname === href ? 'text-bloodRed' : 'text-charcoal',
    );

  return (
    <header className="sticky top-0 z-40 border-b border-charcoal/10 bg-white/95 backdrop-blur">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
        aria-label="Main"
      >
        <Link href="/" className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodRed" aria-label="RoktoDan">
          <RoktoDanLogo />
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)}>
              {l.label}
            </Link>
          ))}
          <LanguageSwitcher className="ml-2" />
          <Button asChild variant="outline" size="sm" className="ml-2 hidden lg:inline-flex">
            <Link href="/dashboard">{t('dashboard')}</Link>
          </Button>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Menu"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md hover:bg-careCream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodRed"
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-charcoal/10 bg-white px-4 py-3 md:hidden">
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn(linkClass(l.href), 'w-full')}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/dashboard" onClick={() => setOpen(false)} className={cn(linkClass('/dashboard'), 'w-full')}>
                {t('dashboard')}
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
