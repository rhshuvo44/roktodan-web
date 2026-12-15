'use client';

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { locales, localeNames, type AppLocale } from '@/i18n/config';
import { Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();

  function switchTo(next: AppLocale) {
    if (next === locale) return;
    router.replace(pathname, { locale: next });
    router.refresh();
  }

  return (
    <div className={cn('inline-flex items-center gap-1', className)} aria-label="Language">
      <Globe className="size-4 text-charcoal/70" aria-hidden />
      {locales.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => switchTo(l)}
          aria-pressed={locale === l}
          className={cn(
            'min-h-[44px] rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodRed',
            locale === l ? 'bg-charcoal text-white' : 'text-charcoal hover:bg-careCream',
          )}
        >
          {localeNames[l]}
        </button>
      ))}
    </div>
  );
}
