import { getCookie } from '@/lib/auth/getCookie';
import { StoredCookies } from '@/models/auth/StoredCookies';
import { NextRequest, NextResponse } from 'next/server';

const CERTIFICATE_DOWNLOAD_ROUTE =
  '/api/v1/certificates/{certificateId}/download';

function buildCertificateDownloadUrl(
  backendBaseUrl: string,
  certificateId: string,
) {
  const route = CERTIFICATE_DOWNLOAD_ROUTE.replace(
    '{certificateId}',
    certificateId,
  );

  return `${backendBaseUrl.replace(/\/$/, '')}${route}`;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ certificateId: string }> },
) {
  try {
    const { certificateId } = await params;

    if (!/^[1-9]\d*$/.test(certificateId)) {
      return NextResponse.json(
        { error: 'Invalid certificate ID.' },
        { status: 400 },
      );
    }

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

    const upstreamHeaders = new Headers({
      Accept: 'application/pdf, application/octet-stream',
      Authorization: `Bearer ${accessToken}`,
    });
    const range = request.headers.get('range');

    if (range) upstreamHeaders.set('Range', range);

    const response = await fetch(
      buildCertificateDownloadUrl(backendBaseUrl, certificateId),
      {
        method: 'GET',
        headers: upstreamHeaders,
        cache: 'no-store',
      },
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to load certificate file.' },
        { status: response.status },
      );
    }

    if (!response.body) {
      return NextResponse.json(
        { error: 'The certificate file is empty.' },
        { status: 502 },
      );
    }

    const shouldDownload =
      request.nextUrl.searchParams.get('download') === 'true';
    const disposition = shouldDownload ? 'attachment' : 'inline';
    const headers = new Headers({
      'Cache-Control': 'private, no-store',
      'Content-Disposition': `${disposition}; filename="certificate-${certificateId}.pdf"`,
      'Content-Type': 'application/pdf',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN',
    });

    for (const headerName of ['accept-ranges', 'content-range']) {
      const value = response.headers.get(headerName);
      if (value) headers.set(headerName, value);
    }

    return new NextResponse(response.body, {
      status: response.status,
      headers,
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to connect to the certificate service.' },
      { status: 502 },
    );
  }
}
