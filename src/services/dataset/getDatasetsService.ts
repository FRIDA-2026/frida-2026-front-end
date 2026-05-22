import { apiServerFetch, ApiServerError } from '@/lib/apiServerFetch'; 
import { PaginatedDatasetResponse } from '@/models/dataset/Dataset';

export async function getDatasetsService(
  limit: number = 8, 
  offset: number = 0,
  searchQuery?: string,
  view: 'all' | 'mine' = 'all'
): Promise<PaginatedDatasetResponse> {
  try {
    // 1. Choose the base route based on the selected tab
    const baseEndpoint = view === 'mine' ? '/api/v1/datasets/me' : '/api/v1/datasets/';
    
    // 2. Build the mandatory pagination parameters
    let endpoint = `${baseEndpoint}?limit=${limit}&offset=${offset}`;

    // 3. If the user typed something in the search, embed the title filter
    if (searchQuery) {
      endpoint += `&title__ilike=${encodeURIComponent(searchQuery)}`;
    }

    const data = await apiServerFetch<PaginatedDatasetResponse>(endpoint, {
      method: 'GET',
      cache: 'no-store',
    });

    return data;
  } catch (error) {
    if (error instanceof ApiServerError) {
      console.error(`[GET Datasets Error] HTTP Status: ${error.status}`);
      console.error(`[GET Datasets Error] FastAPI Details:`, error.data);
      throw new Error(error.message || "Communication failure with the API.");
    }
    console.error("[GET Datasets Error] Unexpected error:", error);
    throw new Error("Internal error while trying to fetch the dataset list.");
  }
}