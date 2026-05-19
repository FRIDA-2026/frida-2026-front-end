import { apiServerFetch, ApiServerError } from '@/lib/apiServerFetch'; 
import { PaginatedDatasetResponse } from '@/models/dataset/Dataset';

export async function getDatasetsService(
  limit: number = 8, 
  offset: number = 0,
  searchQuery?: string,
  view: 'todos' | 'meus' = 'todos' // Novo parâmetro para saber qual aba foi clicada!
): Promise<PaginatedDatasetResponse> {
  try {
    // 1. Escolhemos a rota base baseada na aba que o usuário clicou
    let baseEndpoint = view === 'meus' ? '/api/v1/datasets/me' : '/api/v1/datasets/';
    
    // 2. Montamos os parâmetros obrigatórios de paginação
    let endpoint = `${baseEndpoint}?limit=${limit}&offset=${offset}`;

    // 3. Se o usuário digitou algo na busca, embutimos o filtro do título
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