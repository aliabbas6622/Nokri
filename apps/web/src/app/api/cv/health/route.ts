import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

function getCvMakerUrl() {
  return (process.env.CV_MAKER_URL || 'http://127.0.0.1:8001').replace(/\/$/, '');
}

function getInternalHeaders(): Record<string, string> {
  const apiKey = process.env.INTERNAL_API_KEY;
  return apiKey ? { 'x-internal-api-key': apiKey } : {};
}

export async function GET() {
  try {
    const response = await fetch(`${getCvMakerUrl()}/health`, {
      headers: getInternalHeaders(),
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
    return NextResponse.json({ error: 'CV service unavailable' }, { status: 502 });
  }
}
