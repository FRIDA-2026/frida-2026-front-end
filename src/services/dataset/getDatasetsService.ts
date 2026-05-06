import { apiServerFetch, ApiServerError } from '@/lib/apiServerFetch'; 
import { PaginatedDatasetResponse } from '@/models/dataset/Dataset';

export async function getDatasetsService(): Promise<PaginatedDatasetResponse> {
  try {
    // Passamos a interface PaginatedDatasetResponse diretamente para o wrapper.
    // Ele já faz o parse automático e injeta o JWT.
    const data = await apiServerFetch<PaginatedDatasetResponse>('/api/v1/datasets/', {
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