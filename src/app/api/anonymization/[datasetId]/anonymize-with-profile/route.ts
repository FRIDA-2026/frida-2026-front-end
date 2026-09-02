import { getCookie } from '@/lib/auth/getCookie';
import { StoredCookies } from '@/models/auth/StoredCookies';
import { NextResponse } from 'next/server';
import { apiErrorResponse } from '@/lib/http/apiErrorResponse';
import { UNAUTHORIZED_MESSAGE } from '@/lib/http/messages';

export const dynamic = 'force-dynamic';

function extractErrorMessage(data: unknown): string {
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>;
    if (typeof record.detail === 'string') return record.detail;
    if (
      typeof record.error === 'object' &&
      record.error &&
      'message' in record.error
    ) {
      return String((record.error as { message: unknown }).message);
    }
  }
  return 'Anonymization with profile failed. Please try again.';
}

export function POST(
  request: Request,
  { params }: { params: Promise<{ datasetId: string }> },
): Promise<NextResponse> {
  return Promise.all([
    params,
    getCookie(StoredCookies.access_token),
    request.json().catch(() => ({})),
  ])
    .then(([{ datasetId }, accessToken, body]) => {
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

      const url = `${backendBaseUrl.replace(/\/$/, '')}/api/v1/anonymization/${datasetId}/anonymize-with-profile`;

      return fetch(url, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        cache: 'no-store',
      }).then((response) =>
        response
          .json()
          .catch(() => ({}))
          .then((data) => {
            if (!response.ok) {
              return NextResponse.json(
                { error: extractErrorMessage(data) },
                { status: response.status },
              );
            }
            return NextResponse.json(data);
          }),
      );
    })
    .catch((error) => apiErrorResponse(error));
}
