'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ApiError, fetchProfile, mapErrorCodeToKey, updateProfile } from '@/lib/api';
import type { Gender, PreferredLanguage, ProfileUpdateInput } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { LoadingState } from '@/components/ui/states';

const profileSchema = z.object({
  fullName: z.string().min(2, { message: 'fullNameMin' }).max(100, { message: 'fullNameMax' }),
  dateOfBirth: z.string().optional().nullable(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY']).optional().nullable(),
  profilePhotoUrl: z.string().url({ message: 'invalidUrl' }).optional().nullable().or(z.literal('')),
  preferredLanguage: z.enum(['BN', 'EN']).optional().nullable(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface InitialValues {
  fullName: string;
  dateOfBirth: string | null;
  gender: Gender | null;
  profilePhotoUrl: string | null;
  preferredLanguage: PreferredLanguage | null;
}

export default function ProfileForm() {
  const t = useTranslations('profile');
  const [isLoading, setIsLoading] = useState(true);
  const [initialValues, setInitialValues] = useState<InitialValues>({
    fullName: '',
    dateOfBirth: null,
    gender: null,
    profilePhotoUrl: null,
    preferredLanguage: null,
  });
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverSuccess, setServerSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    mode: 'onBlur',
    defaultValues: {
      fullName: '',
      dateOfBirth: '',
      gender: null,
      profilePhotoUrl: '',
      preferredLanguage: null,
    },
  });

  function loadInitialData() {
    setIsLoading(true);
    fetchProfile()
      .then((data) => {
        const profile = data?.profile;
        if (profile) {
          setInitialValues({
            fullName: profile.fullName ?? '',
            dateOfBirth: profile.dateOfBirth ? profile.dateOfBirth.slice(0, 10) : '',
            gender: profile.gender ?? null,
            profilePhotoUrl: profile.profilePhotoUrl ?? '',
            preferredLanguage: data?.preferredLanguage ?? null,
          });
        }
      })
      .catch((err) => {
        if (err instanceof ApiError && err.code === 'PROFILE_ENDPOINT_UNAVAILABLE') {
          setServerError(t('profileUnavailable'));
        } else {
          setServerError(t('serverError'));
        }
      })
      .finally(() => setIsLoading(false));
  }

  useEffect(() => {
    loadInitialData();
    // Runs once on mount; loadInitialData reads translations and the profile API.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetForm() {
    setServerError(null);
    setServerSuccess(null);
    setValue('fullName', initialValues.fullName, { shouldValidate: true });
    setValue('dateOfBirth', initialValues.dateOfBirth, { shouldValidate: true });
    setValue('gender', initialValues.gender, { shouldValidate: true });
    setValue('profilePhotoUrl', initialValues.profilePhotoUrl, { shouldValidate: true });
    setValue('preferredLanguage', initialValues.preferredLanguage, { shouldValidate: true });
  }

  async function onSubmit(values: ProfileFormValues) {
    setServerError(null);
    setServerSuccess(null);
    const payload: ProfileUpdateInput = {
      fullName: values.fullName,
      dateOfBirth: values.dateOfBirth || null,
      gender: values.gender || null,
      profilePhotoUrl: values.profilePhotoUrl || null,
      preferredLanguage: values.preferredLanguage || null,
    };
    try {
      await updateProfile(payload);
      setServerSuccess(t('saved'));
      setInitialValues({
        fullName: values.fullName,
        dateOfBirth: values.dateOfBirth || null,
        gender: values.gender || null,
        profilePhotoUrl: values.profilePhotoUrl || null,
        preferredLanguage: values.preferredLanguage || null,
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(t(mapErrorCodeToKey(err.code) as never));
      } else {
        setServerError(t('serverError'));
      }
    }
  }

  if (isLoading) return <LoadingState label={t('loading')} />;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {serverError && (
        <div role="alert" className="rounded-lg bg-bloodRed/10 p-4 text-sm text-bloodRed">
          {serverError}
        </div>
      )}
      {serverSuccess && (
        <div role="status" className="rounded-lg bg-healthGreen/10 p-4 text-sm text-healthGreen">
          {serverSuccess}
        </div>
      )}

      <section className="space-y-5">
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-charcoal">
            {t('fullName')}
          </label>
          <input
            id="fullName"
            type="text"
            {...register('fullName')}
            disabled={isSubmitting}
            autoComplete="name"
            className={`mt-1 block w-full rounded-lg border min-h-[44px] px-3 py-2 text-sm text-charcoal placeholder-charcoal/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodRed disabled:opacity-60 ${
              errors.fullName ? 'border-bloodRed' : 'border-charcoal/25'
            }`}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'fullName-error' : undefined}
          />
          {errors.fullName && (
            <p id="fullName-error" role="alert" className="mt-1 text-sm text-bloodRed">
              {t(errors.fullName.message as string)}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="dateOfBirth" className="block text-sm font-medium text-charcoal">
            {t('dateOfBirth')}
          </label>
          <input
            id="dateOfBirth"
            type="date"
            {...register('dateOfBirth', { valueAsDate: false })}
            disabled={isSubmitting}
            className={`mt-1 block w-full rounded-lg border min-h-[44px] px-3 py-2 text-sm text-charcoal placeholder-charcoal/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodRed disabled:opacity-60 ${
              errors.dateOfBirth ? 'border-bloodRed' : 'border-charcoal/25'
            }`}
            aria-invalid={Boolean(errors.dateOfBirth)}
          />
        </div>

        <div>
          <label htmlFor="gender" className="block text-sm font-medium text-charcoal">
            {t('gender')}
          </label>
          <select
            id="gender"
            {...register('gender')}
            disabled={isSubmitting}
            className={`mt-1 block w-full rounded-lg border min-h-[44px] px-3 py-2 text-sm text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodRed disabled:opacity-60 ${
              errors.gender ? 'border-bloodRed' : 'border-charcoal/25'
            }`}
            aria-invalid={Boolean(errors.gender)}
          >
            <option value="">{t('selectGender')}</option>
            <option value="MALE">{t('genderMale')}</option>
            <option value="FEMALE">{t('genderFemale')}</option>
            <option value="OTHER">{t('genderOther')}</option>
            <option value="PREFER_NOT_TO_SAY">{t('genderPreferNotToSay')}</option>
          </select>
        </div>

        <div>
          <label htmlFor="profilePhotoUrl" className="block text-sm font-medium text-charcoal">
            {t('profilePhotoUrl')}
          </label>
          <input
            id="profilePhotoUrl"
            type="url"
            {...register('profilePhotoUrl')}
            disabled={isSubmitting}
            autoComplete="url"
            placeholder="https://example.com/photo.jpg"
            className={`mt-1 block w-full rounded-lg border min-h-[44px] px-3 py-2 text-sm text-charcoal placeholder-charcoal/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodRed disabled:opacity-60 ${
              errors.profilePhotoUrl ? 'border-bloodRed' : 'border-charcoal/25'
            }`}
            aria-invalid={Boolean(errors.profilePhotoUrl)}
            aria-describedby={errors.profilePhotoUrl ? 'photo-error' : undefined}
          />
          {errors.profilePhotoUrl && (
            <p id="photo-error" role="alert" className="mt-1 text-sm text-bloodRed">
              {t(errors.profilePhotoUrl.message as string)}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="preferredLanguage" className="block text-sm font-medium text-charcoal">
            {t('preferredLanguage')}
          </label>
          <select
            id="preferredLanguage"
            {...register('preferredLanguage')}
            disabled={isSubmitting}
            className={`mt-1 block w-full rounded-lg border min-h-[44px] px-3 py-2 text-sm text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodRed disabled:opacity-60 ${
              errors.preferredLanguage ? 'border-bloodRed' : 'border-charcoal/25'
            }`}
            aria-invalid={Boolean(errors.preferredLanguage)}
          >
            <option value="BN">{t('languageBn')}</option>
            <option value="EN">{t('languageEn')}</option>
          </select>
        </div>
      </section>

      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="secondary" onClick={resetForm} disabled={isSubmitting}>
          {t('reset')}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t('saving') : t('save')}
        </Button>
      </div>
    </form>
  );
}