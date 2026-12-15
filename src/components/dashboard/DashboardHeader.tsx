'use client';

import { useTranslations } from 'next-intl';
import { LogOut } from 'lucide-react';
import { useRouter } from '@/i18n/navigation';
import { useLogout, useMe } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';

export default function DashboardHeader() {
  const t = useTranslations('dashboard');
  const router = useRouter();
  const { data: user } = useMe();
  const logoutMutation = useLogout(() => router.replace('/login'));

  const displayName = user?.profile?.fullName || user?.phone || '';

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-xl font-bold text-charcoal">{t('title')}</h1>
        {displayName && <p className="truncate text-sm text-charcoal/70">{displayName}</p>}
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={() => logoutMutation.mutate()}
        disabled={logoutMutation.isPending}
      >
        <LogOut className="size-4" aria-hidden />
        {t('logout')}
      </Button>
    </div>
  );
}
