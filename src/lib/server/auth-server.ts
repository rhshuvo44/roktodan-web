import { cookies } from 'next/headers';
import crypto from 'crypto';

export const ACCESS_COOKIE = 'rd_access';
export const REFRESH_COOKIE = 'rd_refresh';
export const CSRF_COOKIE = 'rd_csrf';
export const CSRF_HEADER = 'x-csrf-token';

const THIRTY_DAYS = 30 * 24 * 60 * 60;
const FIFTEEN_MIN = 15 * 60;

function isProd() {
  return process.env.NODE_ENV === 'production';
}

function backendUrl() {
  return (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
}

export function getBackendUrl() {
  return backendUrl();
}

export function setSessionCookies(accessToken: string, refreshToken: string) {
  const store = cookies();
  store.set(ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    secure: isProd(),
    sameSite: 'lax',
    path: '/',
    maxAge: FIFTEEN_MIN,
  });
  store.set(REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    secure: isProd(),
    sameSite: 'lax',
    path: '/api/auth',
    maxAge: THIRTY_DAYS,
  });
}

export function clearSessionCookies() {
  const store = cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

export function getAccessToken() {
  return cookies().get(ACCESS_COOKIE)?.value;
}

export function getRefreshToken() {
  return cookies().get(REFRESH_COOKIE)?.value;
}

export function ensureCsrfToken() {
  const store = cookies();
  let token = store.get(CSRF_COOKIE)?.value;
  if (!token) {
    token = crypto.randomUUID();
    store.set(CSRF_COOKIE, token, {
      httpOnly: false,
      secure: isProd(),
      sameSite: 'lax',
      path: '/',
      maxAge: THIRTY_DAYS,
    });
  }
  return token;
}

export function verifyCsrf(request: Request): boolean {
  const headerToken = request.headers.get(CSRF_HEADER);
  const cookieToken = cookies().get(CSRF_COOKIE)?.value;
  return Boolean(headerToken && cookieToken && headerToken === cookieToken);
}

export function csrfForbiddenResponse() {
  return Response.json(
    { success: false, message: 'CSRF validation failed', error: { code: 'CSRF_FAILED' } },
    { status: 403 },
  );
}

/** Parse sid claim from refresh JWT without exposing/verifying secrets client-side. Server-only helper for logout forwarding. */
export function parseSessionId(refreshToken: string | undefined): string | undefined {
  if (!refreshToken) return undefined;
  try {
    const parts = refreshToken.split('.');
    if (parts.length !== 3) return undefined;
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64.padEnd(Math.ceil(b64.length / 4) * 4, '=');
    const payload = JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
    return typeof payload.sid === 'string' ? payload.sid : undefined;
  } catch {
    return undefined;
  }
}

export async function backendFetch(
  path: string,
  init: RequestInit & { accessToken?: string } = {},
) {
  const base = backendUrl();
  if (!base) {
    return Response.json(
      { success: false, message: 'API not configured', error: { code: 'API_NOT_CONFIGURED' } },
      { status: 500 },
    ) as unknown as Response;
  }
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string>),
  };
  if (init.accessToken) headers.Authorization = `Bearer ${init.accessToken}`;
  return fetch(`${base}${path}`, { ...init, headers, cache: 'no-store' });
}

export async function refreshTokens(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;
  const res = await backendFetch('/api/v1/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) {
    clearSessionCookies();
    return false;
  }
  const json = await res.json();
  const { accessToken, refreshToken: newRefresh } = json.data || {};
  if (!accessToken || !newRefresh) return false;
  setSessionCookies(accessToken, newRefresh);
  return true;
}

export async function getValidAccessToken(): Promise<string | undefined> {
  const existing = getAccessToken();
  if (existing) return existing;
  const ok = await refreshTokens();
  return ok ? getAccessToken() : undefined;
}
