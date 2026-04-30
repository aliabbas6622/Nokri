import { NextRequest, NextResponse } from 'next/server';
import { getDevUser } from '@/lib/dev-auth';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

function getCvMakerUrl() {
  return (process.env.CV_MAKER_URL || 'http://127.0.0.1:8001').replace(/\/$/, '');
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
  if (!body || !body.user_profile || !body.job || !body.template) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  try {
    const response = await fetch(`${getCvMakerUrl()}/generate/stream`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...getInternalHeaders(),
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'CV generation service error' },
        { status: response.status }
      );
    }

    // Stream the response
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
    console.error('CV SSE proxy error:', e);
    return NextResponse.json({ error: 'Failed to connect to CV service' }, { status: 502 });
  }
}
