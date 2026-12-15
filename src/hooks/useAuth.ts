'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchMe,
  logout,
  logoutAll,
  requestOtp,
  verifyOtp,
} from '@/lib/api';
import type { OtpPurpose, User } from '@/lib/types';

export const authQueryKey = ['me'] as const;

export function useMe(enabled = true) {
  return useQuery<User>({
    queryKey: authQueryKey,
    queryFn: fetchMe,
    enabled,
    retry: false,
    staleTime: 30_000,
  });
}

export function useRequestOtp() {
  return useMutation({
    mutationFn: ({ phone, purpose }: { phone: string; purpose: OtpPurpose }) =>
      requestOtp(phone, purpose),
  });
}

export function useVerifyOtp(onSuccess?: (user: User) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      phone,
      code,
      purpose,
    }: {
      phone: string;
      code: string;
      purpose: OtpPurpose;
    }) => verifyOtp(phone, code, purpose),
    onSuccess: async (data) => {
      if (data.user) {
        queryClient.setQueryData(authQueryKey, data.user);
      }
      await queryClient.invalidateQueries({ queryKey: authQueryKey });
      onSuccess?.(data.user);
    },
  });
}

export function useLogout(onDone?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSettled: async () => {
      queryClient.removeQueries({ queryKey: authQueryKey });
      await queryClient.invalidateQueries();
      onDone?.();
    },
  });
}

export function useLogoutAll(onDone?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logoutAll,
    onSettled: async () => {
      queryClient.removeQueries({ queryKey: authQueryKey });
      await queryClient.invalidateQueries();
      onDone?.();
    },
  });
}

/**
 * OTP session handoff: the phone + purpose travel to /verify-otp via
 * sessionStorage (tab-scoped, no tokens), plus URL fallback handled by caller.
 * Refresh tokens are never stored client-side — see src/lib/server/auth-server.ts.
 */
export const OTP_SESSION_KEY = 'rd_otp_handoff';

export interface OtpHandoff {
  phone: string;
  purpose: OtpPurpose;
}

export function saveOtpHandoff(phone: string, purpose: OtpPurpose) {
  try {
    sessionStorage.setItem(OTP_SESSION_KEY, JSON.stringify({ phone, purpose }));
  } catch {
    // sessionStorage unavailable (private mode) — URL params carry the handoff instead.
  }
}

export function loadOtpHandoff(): OtpHandoff | null {
  try {
    const raw = sessionStorage.getItem(OTP_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OtpHandoff;
    if (!parsed.phone || !parsed.purpose) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearOtpHandoff() {
  try {
    sessionStorage.removeItem(OTP_SESSION_KEY);
  } catch {
    // ignore
  }
}
