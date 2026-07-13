import { getCookie } from '@/lib/auth/getCookie';
import { StoredCookies } from '@/models/auth/StoredCookies';
import { NextResponse } from 'next/server';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ datasetId: string }> },
) {
  try {
    const { datasetId } = await params;
    const accessToken = await getCookie(StoredCookies.access_token);

    if (!accessToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const backendBaseUrl = process.env.BACKEND_URL;
    if (!backendBaseUrl) {
      return NextResponse.json(
        { error: 'Server configuration error.' },
        { status: 500 },
      );
    }

    const url = `${backendBaseUrl.replace(/\/$/, '')}/api/v1/datasets/${datasetId}/preview`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const detail =
        typeof body === 'object' && body !== null && 'detail' in body
          ? String(body.detail)
          : typeof body === 'object' &&
              body !== null &&
              'error' in body &&
              typeof body.error === 'object' &&
              body.error &&
              'message' in body.error
            ? String(body.error.message)
            : 'Failed to load preview. Please try again.';

      return NextResponse.json({ error: detail }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred. Please try again.',
      },
      { status: 500 },
    );
  }
}
