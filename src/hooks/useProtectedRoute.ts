'use client';

import { useEffect } from 'react';
import { usePathname as useIntlPathname, useRouter } from '@/i18n/navigation';
import { useMe } from './useAuth';

export function useProtectedRoute() {
  const router = useRouter();
  const pathname = useIntlPathname();
  const { data: user, isLoading, isError } = useMe();

  useEffect(() => {
    if (!isLoading && (isError || !user)) {
      const next = pathname && pathname !== '/' ? `?next=${encodeURIComponent(pathname)}` : '';
      router.replace(`/login${next}`);
    }
  }, [isLoading, isError, user, pathname, router]);

  return { user, isLoading, isError };
}
