import { ensureCsrfToken } from '@/lib/server/auth-server';

export async function GET() {
  const csrfToken = ensureCsrfToken();
  return Response.json({ success: true, message: 'OK', data: { csrfToken } });
}
