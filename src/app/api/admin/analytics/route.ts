import { NextRequest, NextResponse } from 'next/server';
import { getPayload } from 'payload';
import config from '@payload-config';
import {
  fetchLiveGa4Analytics,
  getDemoAnalyticsData,
  getGa4Credentials,
  type AnalyticsRange,
} from '@/lib/ga4';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function parseRange(value: string | null): AnalyticsRange {
  if (value === '7d' || value === '28d' || value === '90d') return value;
  return '28d';
}

export async function GET(request: NextRequest) {
  try {
    const payload = await getPayload({ config });
    const { user } = await payload.auth({ headers: request.headers });

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please log in to Payload Admin.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const range = parseRange(searchParams.get('range'));
    const refresh = searchParams.get('refresh') === '1';
    const forceDemo = searchParams.get('demo') === '1';

    const creds = getGa4Credentials();
    if (!creds || forceDemo) {
      return NextResponse.json(getDemoAnalyticsData(range), {
        headers: { 'Cache-Control': 'no-store' },
      });
    }

    const data = await fetchLiveGa4Analytics(range, refresh);
    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to fetch Google Analytics data.';
    console.error('[api/admin/analytics] Error:', error);
    return NextResponse.json(
      {
        error: message,
        configured: Boolean(getGa4Credentials()),
      },
      { status: 500 }
    );
  }
}
