import { NextResponse } from 'next/server';
import { apiServerFetch } from '@/lib/apiServerFetch';
import { apiErrorResponse } from '@/lib/http/apiErrorResponse';

export const dynamic = 'force-dynamic';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ datasetId: string }> },
): Promise<NextResponse> {
  try {
    const { datasetId } = await params;
    const body = await request.json().catch(() => ({}));

    const data = await apiServerFetch(
      `/api/v1/anonymization/${datasetId}/anonymize-with-profile`,
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
    );

    return NextResponse.json(data);
  } catch (error) {
    return apiErrorResponse(error);
  }
}
