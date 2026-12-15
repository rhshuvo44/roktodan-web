'use client';

import { useTranslations } from 'next-intl';
import { Calendar, Phone, BadgeCheck, Globe, Shield } from 'lucide-react';
import { useMe } from '@/hooks/useAuth';
import { LoadingState, EmptyState } from '@/components/ui/states';
import { cn } from '@/lib/utils';

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('bn-BD', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function formatDateEn(dateStr: string | null): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function getProfileCompletion(user: { profile: { fullName?: string | null; dateOfBirth?: string | null; gender?: string | null; profilePhotoUrl?: string | null } | null }): number {
  if (!user.profile) return 0;
  const fields = [
    user.profile.fullName,
    user.profile.dateOfBirth,
    user.profile.gender,
    user.profile.profilePhotoUrl,
  ];
  const filled = fields.filter(Boolean).length;
  return Math.round((filled / fields.length) * 100);
}

export default function DashboardOverview() {
  const t = useTranslations('dashboard');
  const { data: user, isLoading, isError } = useMe();

  if (isLoading) return <LoadingState label={t('loading')} />;
  if (isError || !user) return <EmptyState title={t('error')} description={t('error')} />;

  const completion = getProfileCompletion(user);
  const memberSince = user.profile?.dateOfBirth
    ? formatDate(user.profile.dateOfBirth)
    : formatDate(user.createdAt);

  return (
    <div className="space-y-6">
      <section aria-labelledby="overview-heading">
        <h2 id="overview-heading" className="sr-only">
          {t('overview')}
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-xl border border-charcoal/10 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-bloodRed/10 text-bloodRed">
                <Phone className="size-5" aria-hidden />
              </div>
              <div>
                <p className="text-sm text-charcoal/70">{t('phone')}</p>
                <p className="text-lg font-semibold text-charcoal" dir="ltr">
                  {user.phone}
                </p>
              </div>
            </div>
          </article>
          <article className="rounded-xl border border-charcoal/10 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-healthGreen/10 text-healthGreen">
                <BadgeCheck className="size-5" aria-hidden />
              </div>
              <div>
                <p className="text-sm text-charcoal/70">{t('accountStatus')}</p>
                <p className="text-lg font-semibold text-charcoal">
                  {t(`status.${user.status.toLowerCase()}`)}
                </p>
              </div>
            </div>
          </article>
          <article className="rounded-xl border border-charcoal/10 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-bloodRed/10 text-bloodRed">
                <Globe className="size-5" aria-hidden />
              </div>
              <div>
                <p className="text-sm text-charcoal/70">{t('language')}</p>
                <p className="text-lg font-semibold text-charcoal">
                  {user.preferredLanguage === 'BN' ? t('languageBn') : t('languageEn')}
                </p>
              </div>
            </div>
          </article>
          <article className="rounded-xl border border-charcoal/10 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-bloodRed/10 text-bloodRed">
                <Calendar className="size-5" aria-hidden />
              </div>
              <div>
                <p className="text-sm text-charcoal/70">{t('memberSince')}</p>
                <p className="text-lg font-semibold text-charcoal">
                  {memberSince}
                </p>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section aria-labelledby="profile-completion-heading" className="rounded-xl border border-charcoal/10 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 id="profile-completion-heading" className="text-lg font-semibold text-charcoal">
            {t('profileCompletion')}
          </h3>
          <span className={cn('font-bold', completion === 100 ? 'text-healthGreen' : 'text-bloodRed')}>
            {completion}%
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-charcoal/10">
          <div
            className={cn(
              'h-full transition-all duration-500',
              completion === 100 ? 'bg-healthGreen' : 'bg-bloodRed',
            )}
            style={{ width: `${completion}%` }}
            role="progressbar"
            aria-valuenow={completion}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t('profileCompletion')}
          />
        </div>
        <p className="mt-2 text-sm text-charcoal/70">
          {completion === 100
            ? t('profileComplete')
            : t('profileIncomplete', { remaining: 100 - completion })}
        </p>
      </section>

      <section aria-labelledby="account-info-heading" className="rounded-xl border border-charcoal/10 bg-white p-5 shadow-sm">
        <h3 id="account-info-heading" className="text-lg font-semibold text-charcoal">
          {t('accountInfo')}
        </h3>
        <dl className="mt-4 grid gap-3 md:grid-cols-2">
          <div>
            <dt className="text-sm text-charcoal/70">{t('userId')}</dt>
            <dd className="mt-1 font-mono text-sm text-charcoal break-all" dir="ltr">
              {user.id}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-charcoal/70">{t('roleLabel')}</dt>
            <dd className="mt-1 text-sm text-charcoal">{t(`role.${user.role.toLowerCase()}`)}</dd>
          </div>
          <div>
            <dt className="text-sm text-charcoal/70">{t('phoneVerified')}</dt>
            <dd className="mt-1 text-sm text-charcoal">
              {user.phoneVerifiedAt ? formatDateEn(user.phoneVerifiedAt) : t('notVerified')}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-charcoal/70">{t('accountCreated')}</dt>
            <dd className="mt-1 text-sm text-charcoal">
              {formatDateEn(user.createdAt)}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}