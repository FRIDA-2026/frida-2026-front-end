import { apiServerFetch, ApiServerError } from '@/lib/apiServerFetch'; 
import { PaginatedDatasetResponse } from '@/models/dataset/Dataset';

export async function getDatasetsService(
  limit: number = 8, 
  offset: number = 0,
  searchQuery?: string
): Promise<PaginatedDatasetResponse> {
  try {
    let endpoint = `/api/v1/datasets/?limit=${limit}&offset=${offset}`;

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
      console.error(`[GET Datasets Error] Status HTTP: ${error.status}`);
      console.error(`[GET Datasets Error] Detalhes do FastAPI:`, error.data);
      throw new Error(error.message || "Falha de comunicação com a API.");
    }
    console.error("[GET Datasets Error] Erro inesperado:", error);
    throw new Error("Erro interno ao tentar buscar a lista de datasets.");
  }
}