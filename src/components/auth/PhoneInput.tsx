'use client';

import { forwardRef } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  disabled?: boolean;
  id?: string;
}

const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(function PhoneInput(
  { value, onChange, onBlur, error, disabled, id = 'phone' },
  ref,
) {
  const t = useTranslations('auth');
  const describedBy = error ? `${id}-error` : `${id}-hint`;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-charcoal">
        {t('phoneLabel')}
      </label>
      <input
        ref={ref}
        id={id}
        name="phone"
        type="tel"
        autoComplete="tel-national"
        inputMode="tel"
        dir="ltr"
        placeholder={t('phonePlaceholder')}
        value={value}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={cn(
          'min-h-[44px] w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-charcoal placeholder:text-charcoal/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodRed disabled:opacity-60',
          error ? 'border-bloodRed' : 'border-charcoal/25',
        )}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm text-bloodRed">
          {error}
        </p>
      ) : (
        <p id={`${id}-hint`} className="text-xs text-charcoal/60">
          {t('phoneHint')}
        </p>
      )}
    </div>
  );
});

export default PhoneInput;
