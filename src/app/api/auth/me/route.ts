import {
  backendFetch,
  getValidAccessToken,
  refreshTokens,
} from '@/lib/server/auth-server';

interface BackendMe {
  success?: boolean;
  message?: string;
  data?: { user?: unknown };
  error?: { code: string };
}

async function fetchMe(token: string | undefined) {
  return backendFetch('/api/v1/auth/me', {
    method: 'GET',
    accessToken: token,
  });
}

async function toUserResponse(res: Response) {
  const json = (await res.json().catch(() => null)) as BackendMe | null;
  if (res.ok && json?.data?.user) {
    return Response.json({ success: true, message: json.message || 'OK', data: json.data.user });
  }
  return Response.json(
    json ?? { success: false, message: 'Unknown error', error: { code: 'UNKNOWN_ERROR' } },
    { status: res.status },
  );
}

export async function GET() {
  let token = await getValidAccessToken();
  if (!token) {
    return Response.json(
      { success: false, message: 'Session expired', error: { code: 'SESSION_EXPIRED' } },
      { status: 401 },
    );
  }
  let res = await fetchMe(token);
  if (res.status === 401) {
    const refreshed = await refreshTokens();
    if (refreshed) {
      token = await getValidAccessToken();
      res = await fetchMe(token);
    }
  }
  return toUserResponse(res);
}
