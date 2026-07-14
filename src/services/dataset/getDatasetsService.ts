'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';
import { PaginatedDatasetResponse } from '@/models/dataset/Dataset';

export async function getDatasetsService(
  limit: number = 8,
  offset: number = 0,
  searchQuery?: string,
  view: 'all' | 'mine' = 'all',
  status?: string,
  sortBy: 'title' | 'created_at' | null = 'created_at',
  order: 'asc' | 'desc' | null = 'desc',
): Promise<PaginatedDatasetResponse> {
  try {
    // 1. Choose the base route based on the selected tab
    const baseEndpoint =
      view === 'mine' ? '/api/v1/datasets/me' : '/api/v1/datasets/';

    // 2. Build the mandatory pagination parameters
    let endpoint = `${baseEndpoint}?limit=${limit}&offset=${offset}&sort_by=${sortBy}&order=${order}`;

    // 3. If the user typed something in the search, embed the title filter
    if (searchQuery) {
      endpoint += `&title__ilike=${encodeURIComponent(searchQuery)}`;
    }

    if (status) {
      endpoint += `&status=${encodeURIComponent(status)}`;
    }

    const data = await apiServerFetch<PaginatedDatasetResponse>(endpoint, {
      method: 'GET',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });

    return data;
  } catch (error) {
    if (error instanceof ApiServerError) {
      if (process.env.NODE_ENV === 'development') {
        console.error(`[GET Datasets Error] HTTP Status: ${error.status}`);
        console.error(`[GET Datasets Error] FastAPI Details:`, error.data);
      }
      throw error;
    }
    if (process.env.NODE_ENV === 'development')
      console.error('[GET Datasets Error] Unexpected error:', error);
    throw new Error(
      'An unexpected error occurred while fetching the dataset list.',
    );
  }
}
