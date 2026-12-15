'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { LoadingState, ErrorState } from '@/components/ui/states';

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const t = useTranslations('common');
  const { user, isLoading, isError } = useProtectedRoute();

  if (isLoading) return <LoadingState label={t('loading')} />;
  if (isError || !user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <ErrorState description={t('error')} />
      </div>
    );
  }
  return <>{children}</>;
}
