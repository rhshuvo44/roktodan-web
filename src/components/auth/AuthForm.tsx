'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from '@/i18n/navigation';
import { ApiError, mapErrorCodeToKey } from '@/lib/api';
import { isValidBangladeshPhone, normalizeBangladeshPhone } from '@/lib/phone';
import type { OtpPurpose } from '@/lib/types';
import { saveOtpHandoff, useRequestOtp } from '@/hooks/useAuth';
import PhoneInput from './PhoneInput';
import { Button } from '@/components/ui/button';

const phoneSchema = z.object({
  phone: z.string().refine((v) => isValidBangladeshPhone(v), { message: 'invalidPhone' }),
});

type PhoneForm = z.infer<typeof phoneSchema>;

export default function AuthForm({ purpose }: { purpose: OtpPurpose }) {
  const t = useTranslations('auth');
  const router = useRouter();
  const requestOtp = useRequestOtp();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PhoneForm>({
    resolver: zodResolver(phoneSchema),
    mode: 'onBlur',
    defaultValues: { phone: '' },
  });

  const phoneValue = watch('phone') ?? '';

  function onSubmit(values: PhoneForm) {
    setServerError(null);
    const normalized = normalizeBangladeshPhone(values.phone) ?? values.phone.trim();
    requestOtp.mutate(
      { phone: normalized, purpose },
      {
        onSuccess: () => {
          saveOtpHandoff(normalized, purpose);
          router.push(
            `/verify-otp?phone=${encodeURIComponent(normalized)}&purpose=${purpose}` as never,
          );
        },
        onError: (error) => {
          if (error instanceof ApiError) {
            setServerError(t(mapErrorCodeToKey(error.code) as never));
          } else {
            setServerError(t('serverError'));
          }
        },
      },
    );
  }

  const phoneError = errors.phone ? t('phoneInvalid') : undefined;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <PhoneInput
        value={phoneValue}
        onChange={(value) => setValue('phone', value, { shouldValidate: false })}
        error={phoneError}
        disabled={requestOtp.isPending}
      />
      {serverError && (
        <p role="alert" className="text-sm text-bloodRed">
          {serverError}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={requestOtp.isPending}>
        {requestOtp.isPending ? t('sending') : t('sendOtp')}
      </Button>
    </form>
  );
}
