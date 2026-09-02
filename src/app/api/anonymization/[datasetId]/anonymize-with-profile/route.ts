import { getCookie } from '@/lib/auth/getCookie';
import { StoredCookies } from '@/models/auth/StoredCookies';
import { NextResponse } from 'next/server';
import { apiErrorResponse } from '@/lib/http/apiErrorResponse';
import { UNAUTHORIZED_MESSAGE } from '@/lib/http/messages';

export const dynamic = 'force-dynamic';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ datasetId: string }> },
): Promise<NextResponse> {
  try {
    const { datasetId } = await params;
    const accessToken = await getCookie(StoredCookies.access_token);

    if (!accessToken) {
      return NextResponse.json(
        { error: UNAUTHORIZED_MESSAGE },
        { status: 401 },
      );
    }

    const backendBaseUrl = process.env.BACKEND_URL;
    if (!backendBaseUrl) {
      return NextResponse.json(
        { error: 'Server configuration error.' },
        { status: 500 },
      );
    }

    const body = await request.json().catch(() => ({}));
    const url = `${backendBaseUrl.replace(/\/$/, '')}/api/v1/anonymization/${datasetId}/anonymize-with-profile`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      cache: 'no-store',
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const detail =
        typeof data === 'object' &&
        data !== null &&
        'detail' in data &&
        typeof data.detail === 'string'
          ? data.detail
          : typeof data === 'object' &&
              data !== null &&
              'error' in data &&
              typeof data.error === 'object' &&
              data.error &&
              'message' in data.error
            ? String(data.error.message)
            : 'Anonymization with profile failed. Please try again.';

      return NextResponse.json({ error: detail }, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    return apiErrorResponse(error);
  }
}
