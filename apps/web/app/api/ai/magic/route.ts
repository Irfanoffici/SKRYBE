import { NextRequest } from 'next/server';

const backend = (process.env.NESTJS_API_URL || 'http://localhost:4000').replace(/\/$/, '');

export async function POST(req: NextRequest) {
  const url = `${backend}/api/ai/magic`;
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  const auth = req.headers.get('authorization');
  if (auth) headers['authorization'] = auth;

  const body = await req.text();
  const res = await fetch(url, { method: 'POST', headers, body, keepalive: true });
  const resBody = await res.text();
  return new Response(resBody, { status: res.status, headers: { 'content-type': res.headers.get('content-type') || 'application/json' } });
}
