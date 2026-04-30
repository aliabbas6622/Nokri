import { NextRequest, NextResponse } from 'next/server';
import { getDevUser } from '@/lib/dev-auth';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

function getDiscoveryUrl() {
  return (process.env.DISCOVERY_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
}

function getInternalHeaders(): Record<string, string> {
  const apiKey = process.env.INTERNAL_API_KEY;
  return apiKey ? { 'x-internal-api-key': apiKey } : {};
}

export async function POST(request: NextRequest) {
  const devUser = await getDevUser(request);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user && !devUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  if (!body || typeof body.query !== 'string' || typeof body.location !== 'string') {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const { query, location, limit } = body;

  try {
    const response = await fetch(`${getDiscoveryUrl()}/discover/stream`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...getInternalHeaders(),
      },
      body: JSON.stringify({ query, location, limit: limit || 10 }),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Discovery service error' },
        { status: response.status }
      );
    }

    // Stream the response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            controller.enqueue(value);
          }
        } catch (e) {
          // Stream interrupted
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'application/x-ndjson',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (e) {
    console.error('SSE proxy error:', e);
    return NextResponse.json({ error: 'Failed to connect to discovery service' }, { status: 502 });
  }
}
