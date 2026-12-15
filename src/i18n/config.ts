export const locales = ['bn', 'en'] as const;

export type AppLocale = (typeof locales)[number];

export const defaultLocale: AppLocale = 'bn';

export const localeNames: Record<AppLocale, string> = {
  bn: 'বাংলা',
  en: 'English',
};

export function isLocale(value: string): value is AppLocale {
  return (locales as readonly string[]).includes(value);
}

export function getConfig(): { locales: AppLocale[]; defaultLocale: AppLocale } {
  return { locales: [...locales], defaultLocale };
}
