import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getDevUser } from '@/lib/dev-auth';

export const runtime = 'nodejs';

const REQUEST_TIMEOUT_MS = 60_000;

function getDiscoveryUrl() {
  return (process.env.DISCOVERY_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
}

function getInternalHeaders(): Record<string, string> {
  const apiKey = process.env.INTERNAL_API_KEY;
  return apiKey ? { 'x-internal-api-key': apiKey } : {};
}

async function readJson(request: NextRequest) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  // Check for dev bypass first
  const devUser = await getDevUser(request);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !devUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson(request);
  if (!body || typeof body.query !== 'string') {
    return NextResponse.json({ error: 'Invalid discovery request' }, { status: 400 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${getDiscoveryUrl()}/discover`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...getInternalHeaders(),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: 'no-store',
    });

    const text = await response.text();
    return new NextResponse(text, {
      status: response.status,
      headers: {
        'content-type': response.headers.get('content-type') || 'application/json',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Discovery service unavailable' }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
