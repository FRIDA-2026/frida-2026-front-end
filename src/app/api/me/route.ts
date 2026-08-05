import 'server-only';

import { NextResponse } from 'next/server';
import { apiServerFetch } from '@/lib/apiServerFetch';
import { apiErrorResponse } from '@/lib/http/apiErrorResponse';
import { z } from 'zod';

const meResponseSchema = z.object({
  id: z.number(),
  first_name: z.string(),
  middle_name: z.string().nullable().optional(),
  last_name: z.string(),
  email: z.email(),
  role: z.enum(['ADMIN', 'CLIENT']),
  status: z.enum(['PENDING', 'ACTIVE', 'DISABLED', 'DELETED']),
});

export async function GET() {
  try {
    const data = await apiServerFetch<unknown>('/api/v1/users/me', {
      method: 'GET',
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    });

    const parsed = meResponseSchema.safeParse(data);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid server response.' },
        { status: 502 },
      );
    }

    const safeUser = {
      id: parsed.data.id,
      first_name: parsed.data.first_name,
      middle_name: parsed.data.middle_name ?? null,
      last_name: parsed.data.last_name,
      email: parsed.data.email,
      role: parsed.data.role,
      status: parsed.data.status,
    };

    return NextResponse.json(safeUser);
  } catch (e) {
    return apiErrorResponse(e);
  }
}
