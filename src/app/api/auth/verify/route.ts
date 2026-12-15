import { backendFetch, setSessionCookies } from '@/lib/server/auth-server';

interface BackendVerify {
  success?: boolean;
  message?: string;
  data?: { user?: unknown; accessToken?: string; refreshToken?: string };
  error?: { code: string };
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const res = await backendFetch('/api/v1/auth/verify', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  const json = (await res.json().catch(() => null)) as BackendVerify | null;

  const accessToken = json?.data?.accessToken;
  const refreshToken = json?.data?.refreshToken;
  if (res.ok && accessToken && refreshToken) {
    setSessionCookies(accessToken, refreshToken);
    return Response.json({
      success: true,
      message: json?.message || 'OK',
      data: { user: json.data?.user },
    });
  }

  return Response.json(
    json ?? { success: false, message: 'Unknown error', error: { code: 'UNKNOWN_ERROR' } },
    { status: res.status },
  );
}
