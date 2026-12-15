import { backendFetch } from '@/lib/server/auth-server';

async function passthrough(res: Response) {
  const text = await res.text();
  return new Response(text, {
    status: res.status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const res = await backendFetch('/api/v1/auth/otp/request', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return passthrough(res);
}
