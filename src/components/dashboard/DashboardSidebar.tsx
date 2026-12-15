'use client';

import { useTranslations } from 'next-intl';
import { LayoutDashboard, UserRound, Settings } from 'lucide-react';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

const links = [
  { href: '/dashboard', key: 'overview', icon: LayoutDashboard },
  { href: '/dashboard/profile', key: 'profile', icon: UserRound },
  { href: '/dashboard/settings', key: 'settings', icon: Settings },
] as const;

export default function DashboardSidebar() {
  const tNav = useTranslations('nav');
  const tDash = useTranslations('dashboard');
  const pathname = usePathname();

  function label(key: (typeof links)[number]['key']) {
    if (key === 'overview') return tDash('overview');
    if (key === 'profile') return tNav('profile');
    return tNav('settings');
  }

  return (
    <nav aria-label={tDash('title')} className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
      {links.map(({ href, key, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={key}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodRed',
              active ? 'bg-bloodRed text-white' : 'text-charcoal hover:bg-careCream',
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label(key)}
          </Link>
        );
      })}
    </nav>
  );
}
