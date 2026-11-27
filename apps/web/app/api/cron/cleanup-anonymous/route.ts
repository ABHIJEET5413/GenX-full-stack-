import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';

const safeEqual = (expected: string, actual: string): boolean =>
  timingSafeEqual(createHash('sha256').update(expected).digest(), createHash('sha256').update(actual).digest());

const extractCronSecret = (request: Request): string | undefined => {
  const headerSecret = request.headers.get('x-cron-secret')?.trim();
  if (headerSecret) return headerSecret;
  const auth = request.headers.get('authorization');
  if (auth?.startsWith('Bearer ')) return auth.slice(7).trim();
  return undefined;
};

const handleCron = async (request: Request): Promise<NextResponse> => {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) {
    return NextResponse.json({ code: 'CRON_NOT_CONFIGURED' }, { status: 503 });
  }
  const provided = extractCronSecret(request);
  if (!provided || !safeEqual(cronSecret, provided)) {
    return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });
  }

  const gatewayUrl = (
    process.env.AUTH_GATEWAY_URL ??
    process.env.NEXT_PUBLIC_GATEWAY_URL ??
    'http://localhost:4000'
  ).replace(/\/+$/, '');

  try {
    const response = await fetch(`${gatewayUrl}/auth/cron/cleanup-anonymous`, {
      method: 'POST',
      headers: { 'x-cron-secret': cronSecret },
      cache: 'no-store',
    });
    const body = await response.json().catch(() => ({ ok: response.ok }));
    return NextResponse.json(body, { status: response.status });
  } catch {
    return NextResponse.json({ code: 'CLEANUP_UPSTREAM_UNAVAILABLE' }, { status: 503 });
  }
};

export const GET = handleCron;
export const POST = handleCron;
