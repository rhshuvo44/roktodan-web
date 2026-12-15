import type {
  ApiEnvelope,
  OtpPurpose,
  OtpRequestData,
  ProfileUpdateInput,
  User,
  VerifyData,
} from './types';
import { ApiError } from './types';

let csrfToken: string | null = null;

async function fetchCsrfToken(): Promise<string> {
  if (csrfToken) return csrfToken;
  const res = await fetch('/api/auth/csrf', { credentials: 'same-origin' });
  const json = (await res.json().catch(() => null)) as {
    data?: { csrfToken?: string };
    csrfToken?: string;
  } | null;
  csrfToken = json?.data?.csrfToken || json?.csrfToken || '';
  return csrfToken;
}

async function handle<T>(res: Response): Promise<T> {
  const json = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!res.ok) {
    const code = json?.error?.code || json?.message || 'UNKNOWN_ERROR';
    throw new ApiError(res.status, code, json?.message);
  }
  if (!json) throw new ApiError(res.status, 'UNKNOWN_ERROR');
  return json.data;
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit & { csrf?: boolean } = {},
): Promise<T> {
  const { csrf, headers, ...rest } = init;
  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };
  if (csrf) {
    const token = await fetchCsrfToken();
    if (token) finalHeaders['x-csrf-token'] = token;
  }
  let res: Response;
  try {
    res = await fetch(path, {
      ...rest,
      headers: finalHeaders,
      credentials: 'same-origin',
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR');
  }
  if (res.status === 401 && !path.startsWith('/api/auth/')) {
    // BFF already tries refresh for /me; surface session expiry to caller.
    throw new ApiError(401, 'SESSION_EXPIRED');
  }
  return handle<T>(res);
}

export async function requestOtp(phone: string, purpose: OtpPurpose) {
  return apiRequest<OtpRequestData>('/api/auth/otp-request', {
    method: 'POST',
    body: JSON.stringify({ phone, purpose }),
  });
}

export async function verifyOtp(phone: string, code: string, purpose: OtpPurpose) {
  return apiRequest<VerifyData>('/api/auth/verify', {
    method: 'POST',
    body: JSON.stringify({ phone, code, purpose }),
  });
}

export async function fetchMe() {
  return apiRequest<User>('/api/auth/me', { method: 'GET' });
}

export async function fetchProfile() {
  return apiRequest<User>('/api/profile', { method: 'GET' });
}

export async function updateProfile(input: ProfileUpdateInput) {
  return apiRequest<User>('/api/profile', {
    method: 'PATCH',
    csrf: true,
    body: JSON.stringify(input),
  });
}

export async function logout() {
  return apiRequest<Record<string, never>>('/api/auth/logout', {
    method: 'POST',
    csrf: true,
    body: JSON.stringify({}),
  });
}

export async function logoutAll() {
  return apiRequest<Record<string, never>>('/api/auth/logout-all', {
    method: 'POST',
    csrf: true,
    body: JSON.stringify({}),
  });
}

export async function refreshSession() {
  return apiRequest<Record<string, never>>('/api/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export function mapErrorCodeToKey(code: string): string {
  switch (code) {
    case 'INVALID_PHONE':
      return 'invalidPhone';
    case 'RESEND_COOLDOWN':
      return 'cooldown';
    case 'INVALID_OTP':
      return 'otpInvalid';
    case 'OTP_EXPIRED':
      return 'otpExpired';
    case 'OTP_ATTEMPTS_EXCEEDED':
      return 'tooManyAttempts';
    case 'USER_SUSPENDED':
      return 'userSuspended';
    case 'NETWORK_ERROR':
      return 'networkError';
    case 'SESSION_EXPIRED':
    case 'UNAUTHORIZED':
    case 'INVALID_TOKEN':
    case 'INVALID_REFRESH':
      return 'sessionExpired';
    case 'CSRF_FAILED':
      return 'sessionExpired';
    case 'PROFILE_ENDPOINT_UNAVAILABLE':
      return 'profileUnavailable';
    default:
      return 'serverError';
  }
}

export { ApiError };
