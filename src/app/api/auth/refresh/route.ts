import { refreshTokens } from '@/lib/server/auth-server';

export async function POST() {
  const ok = await refreshTokens();
  if (!ok) {
    return Response.json(
      { success: false, message: 'Session expired', error: { code: 'SESSION_EXPIRED' } },
      { status: 401 },
    );
  }
  return Response.json({ success: true, message: 'OK', data: {} });
}
