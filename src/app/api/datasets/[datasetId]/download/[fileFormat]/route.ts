import { getCookie } from '@/lib/auth/getCookie';
import { StoredCookies } from '@/models/auth/StoredCookies';
import { NextResponse } from 'next/server';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ datasetId: string; fileFormat: string }> },
) {
  try {
    const { datasetId, fileFormat } = await params;
    const backendBaseUrl = process.env.BACKEND_URL;
    const endpoint = `${backendBaseUrl}/api/v1/datasets/${datasetId}/download?format=${fileFormat}`;
    const accessToken = await getCookie(StoredCookies.access_token);

    if (!accessToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        Accept: 'application/octet-stream, */*',
        Authorization: `Bearer ${accessToken}`,
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      const contentType = response.headers.get('content-type') ?? 'text/plain';
      const message = await response.text();

      return new NextResponse(message || 'Download failed. Please try again.', {
        status: response.status,
        headers: {
          'content-type': contentType,
        },
      });
    }

    const headers = new Headers();
    const contentType = response.headers.get('content-type');
    const contentDisposition = response.headers.get('content-disposition');

    if (contentType) headers.set('content-type', contentType);
    if (contentDisposition)
      headers.set('content-disposition', contentDisposition);

    return new NextResponse(response.body, {
      status: response.status,
      headers,
    });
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
