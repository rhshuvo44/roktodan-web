'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter, Link } from '@/i18n/navigation';
import { ApiError, mapErrorCodeToKey } from '@/lib/api';
import { normalizeBangladeshPhone } from '@/lib/phone';
import type { OtpPurpose } from '@/lib/types';
import { clearOtpHandoff, loadOtpHandoff, useRequestOtp, useVerifyOtp } from '@/hooks/useAuth';
import OTPInput from './OTPInput';
import { Button } from '@/components/ui/button';
import { LoadingState } from '@/components/ui/states';

const RESEND_COOLDOWN_SECONDS = 60;

interface Props {
  phoneParam?: string;
  purposeParam?: string;
}

function parsePurpose(raw: string | undefined): OtpPurpose {
  return raw === 'REGISTRATION' ? 'REGISTRATION' : 'LOGIN';
}

export default function VerifyOtpForm({ phoneParam, purposeParam }: Props) {
  const t = useTranslations('auth');
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [phone, setPhone] = useState('');
  const [purpose, setPurpose] = useState<OtpPurpose>('LOGIN');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  const requestOtp = useRequestOtp();
  const verifyOtp = useVerifyOtp(() => {
    clearOtpHandoff();
    router.replace('/dashboard');
  });

  useEffect(() => {
    const handoff = loadOtpHandoff();
    const handoffPhone = handoff?.phone ? normalizeBangladeshPhone(handoff.phone) : null;
    const urlPhone = phoneParam ? normalizeBangladeshPhone(phoneParam) : null;
    setPhone(handoffPhone ?? urlPhone ?? '');
    setPurpose(handoff?.purpose ?? parsePurpose(purposeParam));
    setHydrated(true);
  }, [phoneParam, purposeParam]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  if (!hydrated) return <LoadingState />;

  const busy = verifyOtp.isPending || requestOtp.isPending;

  function handleVerify(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (!phone) {
      setError(t('serverError'));
      return;
    }
    if (code.length !== 6) {
      setError(t('otpInvalid'));
      return;
    }
    verifyOtp.mutate(
      { phone, code, purpose },
      {
        onSuccess: () => setNotice(t('otpSuccess')),
        onError: (err) => {
          if (err instanceof ApiError) {
            setError(t(mapErrorCodeToKey(err.code) as never));
          } else {
            setError(t('serverError'));
          }
        },
      },
    );
  }

  function handleResend() {
    if (!phone || cooldown > 0 || busy) return;
    setError(null);
    setNotice(null);
    requestOtp.mutate(
      { phone, purpose },
      {
        onSuccess: () => {
          setCooldown(RESEND_COOLDOWN_SECONDS);
          setNotice(t('otpSent'));
        },
        onError: (err) => {
          if (err instanceof ApiError) {
            setError(t(mapErrorCodeToKey(err.code) as never));
            if (err.code === 'RESEND_COOLDOWN') setCooldown(RESEND_COOLDOWN_SECONDS);
          } else {
            setError(t('serverError'));
          }
        },
      },
    );
  }

  if (!phone) {
    return (
      <div className="space-y-4 text-center">
        <p role="alert" className="text-sm text-bloodRed">
          {t('serverError')}
        </p>
        <Link
          href="/login"
          className="inline-flex min-h-[44px] items-center text-sm font-medium text-bloodRed underline-offset-4 hover:underline"
        >
          {t('wrongNumber')}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleVerify} noValidate className="space-y-5">
      <p className="text-sm text-charcoal/70" dir="ltr">
        {phone}
      </p>
      <OTPInput value={code} onChange={setCode} error={error ?? undefined} disabled={busy} />
      {error && (
        <p role="alert" className="text-sm text-bloodRed">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm text-healthGreen">
          {notice}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={busy || code.length !== 6}>
        {verifyOtp.isPending ? t('verifying') : t('verify')}
      </Button>
      <div className="flex items-center justify-between gap-3 text-sm">
        {cooldown > 0 ? (
          <span className="text-charcoal/60" aria-live="polite">
            {t('resendIn', { seconds: cooldown })}
          </span>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            disabled={busy}
            className="min-h-[44px] font-medium text-bloodRed underline-offset-4 hover:underline disabled:opacity-50"
          >
            {t('resend')}
          </button>
        )}
        <Link
          href={purpose === 'REGISTRATION' ? '/register' : '/login'}
          className="inline-flex min-h-[44px] items-center text-charcoal/70 underline-offset-4 hover:underline"
        >
          {t('wrongNumber')}
        </Link>
      </div>
    </form>
  );
}