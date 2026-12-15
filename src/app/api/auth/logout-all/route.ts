import {
  backendFetch,
  clearSessionCookies,
  csrfForbiddenResponse,
  getAccessToken,
  verifyCsrf,
} from '@/lib/server/auth-server';

export async function POST(request: Request) {
  if (!verifyCsrf(request)) return csrfForbiddenResponse();
  try {
    await backendFetch('/api/v1/auth/logout-all', {
      method: 'POST',
      accessToken: getAccessToken(),
      body: JSON.stringify({}),
    });
  } catch {
    // Local session is cleared regardless.
  }
  clearSessionCookies();
  return Response.json({ success: true, message: 'OK', data: {} });
}
