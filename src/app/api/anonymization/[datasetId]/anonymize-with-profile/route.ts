import { NextResponse } from 'next/server';
import { apiServerFetch } from '@/lib/apiServerFetch';
import { apiErrorResponse } from '@/lib/http/apiErrorResponse';

export const dynamic = 'force-dynamic';

export function POST(
  request: Request,
  { params }: { params: Promise<{ datasetId: string }> },
): Promise<NextResponse> {
  return Promise.all([params, request.json().catch(() => ({}))])
    .then(([{ datasetId }, body]) =>
      apiServerFetch(
        `/api/v1/anonymization/${datasetId}/anonymize-with-profile`,
        {
          method: 'POST',
          body: JSON.stringify(body),
        },
      ),
    )
    .then((data) => NextResponse.json(data))
    .catch((error) => apiErrorResponse(error));
}
