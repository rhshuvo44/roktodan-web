import {
  backendFetch,
  clearSessionCookies,
  csrfForbiddenResponse,
  getAccessToken,
  getRefreshToken,
  parseSessionId,
  verifyCsrf,
} from '@/lib/server/auth-server';

export async function POST(request: Request) {
  if (!verifyCsrf(request)) return csrfForbiddenResponse();
  const sessionId = parseSessionId(getRefreshToken());
  try {
    await backendFetch('/api/v1/auth/logout', {
      method: 'POST',
      accessToken: getAccessToken(),
      body: JSON.stringify(sessionId ? { sessionId } : {}),
    });
  } catch {
    // Local session is cleared regardless; backend revocation is best-effort here.
  }
  clearSessionCookies();
  return Response.json({ success: true, message: 'OK', data: {} });
}
