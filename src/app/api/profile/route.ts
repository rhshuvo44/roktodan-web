import {
  backendFetch,
  csrfForbiddenResponse,
  getValidAccessToken,
  refreshTokens,
  verifyCsrf,
} from '@/lib/server/auth-server';

interface BackendUser {
  success?: boolean;
  message?: string;
  data?: { user?: unknown } | unknown;
  error?: { code: string };
}

function unwrapUser(json: BackendUser | null): unknown {
  if (json?.data && typeof json.data === 'object' && 'user' in (json.data as object)) {
    return (json.data as { user?: unknown }).user;
  }
  return json?.data;
}

export async function GET() {
  let token = await getValidAccessToken();
  if (!token) {
    return Response.json(
      { success: false, message: 'Session expired', error: { code: 'SESSION_EXPIRED' } },
      { status: 401 },
    );
  }
  let res = await backendFetch('/api/v1/auth/me', { method: 'GET', accessToken: token });
  if (res.status === 401) {
    const refreshed = await refreshTokens();
    if (refreshed) {
      token = await getValidAccessToken();
      res = await backendFetch('/api/v1/auth/me', { method: 'GET', accessToken: token });
    }
  }
  const json = (await res.json().catch(() => null)) as BackendUser | null;
  if (res.ok) {
    return Response.json({ success: true, message: json?.message || 'OK', data: unwrapUser(json) });
  }
  return Response.json(
    json ?? { success: false, message: 'Unknown error', error: { code: 'UNKNOWN_ERROR' } },
    { status: res.status },
  );
}

export async function PATCH(request: Request) {
  if (!verifyCsrf(request)) return csrfForbiddenResponse();
  const body = await request.json().catch(() => ({}));
  let token = await getValidAccessToken();
  if (!token) {
    return Response.json(
      { success: false, message: 'Session expired', error: { code: 'SESSION_EXPIRED' } },
      { status: 401 },
    );
  }
  // Backend Sprint contract (W-B3): GET/PATCH /api/v1/users/me is specified by the
  // web spec but not yet implemented in the backend. Forward honestly; surface
  // unavailable instead of faking success or data.
  let res = await backendFetch('/api/v1/users/me', {
    method: 'PATCH',
    accessToken: token,
    body: JSON.stringify(body),
  });
  if (res.status === 401) {
    const refreshed = await refreshTokens();
    if (refreshed) {
      token = await getValidAccessToken();
      res = await backendFetch('/api/v1/users/me', {
        method: 'PATCH',
        accessToken: token,
        body: JSON.stringify(body),
      });
    }
  }
  if (res.status === 404) {
    return Response.json(
      {
        success: false,
        message: 'Profile endpoint not available yet',
        error: { code: 'PROFILE_ENDPOINT_UNAVAILABLE' },
      },
      { status: 501 },
    );
  }
  const json = (await res.json().catch(() => null)) as BackendUser | null;
  if (res.ok) {
    return Response.json({ success: true, message: json?.message || 'OK', data: unwrapUser(json) });
  }
  return Response.json(
    json ?? { success: false, message: 'Unknown error', error: { code: 'UNKNOWN_ERROR' } },
    { status: res.status },
  );
}
