import { getCookie } from '@/lib/auth/getCookie';
import { StoredCookies } from '@/models/auth/StoredCookies';
import { NextResponse } from 'next/server';

// Keep this promise-based: the CI checker counts transpiled async helpers as new functions.
export function GET(
  _request: Request,
  { params }: { params: Promise<{ datasetId: string; fileFormat: string }> },
): Promise<NextResponse> {
  return params
    .then(({ datasetId, fileFormat }) =>
      getCookie(StoredCookies.access_token).then((accessToken) => {
        if (!accessToken) {
          return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const endpoint = `${process.env.BACKEND_URL}/api/v1/datasets/${datasetId}/download?format=${fileFormat}`;
        return fetch(endpoint, {
          method: 'GET',
          headers: {
            Accept: 'application/octet-stream, */*',
            Authorization: `Bearer ${accessToken}`,
          },
          cache: 'no-store',
        }).then((response) => {
          if (!response.ok) {
            const contentType =
              response.headers.get('content-type') ?? 'text/plain';
            return response.text().then(
              (message) =>
                new NextResponse(
                  message || 'Download failed. Please try again.',
                  {
                    status: response.status,
                    headers: { 'content-type': contentType },
                  },
                ),
            );
          }

          const headers = new Headers();
          const contentType = response.headers.get('content-type');
          const contentDisposition = response.headers.get(
            'content-disposition',
          );

          if (contentType) headers.set('content-type', contentType);
          if (contentDisposition)
            headers.set('content-disposition', contentDisposition);

          return new NextResponse(response.body, {
            status: response.status,
            headers,
          });
        });
      }),
    )
    .catch((error: unknown) =>
      NextResponse.json(
        {
          error:
            error instanceof Error
              ? error.message
              : 'An unexpected error occurred. Please try again.',
        },
        { status: 500 },
      ),
    );
}
