import { getCookie } from '@/lib/auth/getCookie';
import { StoredCookies } from '@/models/auth/StoredCookies';
import { NextResponse } from 'next/server';
import { apiErrorResponse } from '@/lib/http/apiErrorResponse';
import { UNAUTHORIZED_MESSAGE } from '@/lib/http/messages';

export const dynamic = 'force-dynamic';

export function POST(
  request: Request,
  { params }: { params: Promise<{ datasetId: string }> },
): Promise<NextResponse> {
  return params
    .then(({ datasetId }) =>
      getCookie(StoredCookies.access_token).then((accessToken) => {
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

        const url = `${backendBaseUrl.replace(/\/$/, '')}/api/v1/anonymization/${datasetId}/upload`;
        // Forward the multipart content-type (with its boundary) so the backend
        // can parse the uploaded file; the body is streamed through instead of
        // buffered (datasets can be large).
        const contentType =
          request.headers.get('content-type') ?? 'application/octet-stream';

        // Node fetch requires duplex: 'half' when the body is a web ReadableStream.
        const fetchInit: RequestInit & { duplex?: 'half' } = {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': contentType,
          },
          body: request.body,
          cache: 'no-store',
        };
        if (request.body) {
          fetchInit.duplex = 'half';
        }

        return fetch(url, fetchInit).then((response) =>
          response
            .json()
            .catch(() => ({}))
            .then((data) => {
              if (!response.ok) {
                const detail =
                  typeof data === 'object' &&
                  data !== null &&
                  'detail' in data &&
                  typeof data.detail === 'string'
                    ? data.detail
                    : 'Upload failed. Please try again.';
                return NextResponse.json(
                  { error: detail },
                  { status: response.status },
                );
              }
              return NextResponse.json(data);
            }),
        );
      }),
    )
    .catch((error) => apiErrorResponse(error));
}
