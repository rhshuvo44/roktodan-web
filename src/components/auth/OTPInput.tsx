'use client';

import { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  id?: string;
}

export default function OTPInput({ value, onChange, error, disabled, id = 'otp-code' }: OTPInputProps) {
  const t = useTranslations('auth');
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? '');

  function focusAt(index: number) {
    inputsRef.current[index]?.focus();
  }

  function setDigit(index: number, raw: string) {
    const digit = raw.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = digit;
    onChange(next.join(''));
    if (digit && index < 5) focusAt(index + 1);
  }

  function handlePaste(index: number, pasted: string) {
    const cleaned = pasted.replace(/\D/g, '').slice(0, 6 - index);
    if (!cleaned) return;
    const next = [...digits];
    for (let i = 0; i < cleaned.length; i += 1) next[index + i] = cleaned[i];
    onChange(next.join(''));
    focusAt(Math.min(5, index + cleaned.length));
  }

  return (
    <div className="space-y-1.5">
      <span id={`${id}-label`} className="block text-sm font-medium text-charcoal">
        {t('codeLabel')}
      </span>
      <div
        role="group"
        aria-labelledby={`${id}-label`}
        aria-describedby={error ? `${id}-error` : undefined}
        className="flex gap-2"
        dir="ltr"
      >
        {digits.map((digit, i) => (
          <input
            key={i}
            ref={(el) => {
              inputsRef.current[i] = el;
            }}
            id={`${id}-${i}`}
            type="text"
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`${t('codeLabel')} ${i + 1}`}
            aria-invalid={Boolean(error)}
            maxLength={i === 0 ? 6 : 1}
            value={digit}
            disabled={disabled}
            onChange={(e) => setDigit(i, e.target.value)}
            onPaste={(e) => {
              e.preventDefault();
              handlePaste(i, e.clipboardData.getData('text'));
            }}
            onKeyDown={(e) => {
              if (e.key === 'Backspace' && !digit && i > 0) focusAt(i - 1);
              if (e.key === 'ArrowLeft' && i > 0) focusAt(i - 1);
              if (e.key === 'ArrowRight' && i < 5) focusAt(i + 1);
            }}
            onFocus={(e) => e.target.select()}
            className={cn(
              'h-12 w-full min-w-0 flex-1 rounded-lg border bg-white text-center text-lg font-semibold text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodRed disabled:opacity-60',
              error ? 'border-bloodRed' : 'border-charcoal/25',
            )}
          />
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-bloodRed">
          {error}
        </p>
      )}
    </div>
  );
}
