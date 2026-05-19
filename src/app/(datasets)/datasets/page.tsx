import { getDatasetsService } from '@/services/dataset/getDatasetsService';
import { DatasetCard } from '@/components/pages/datasets/list/DatasetCard';
import Link from 'next/link';
import { Button } from '@/components/ui/shadcn/button';
import {
  Plus,
  Database,
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';

export default async function DatasetsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const currentPage = Number(sp.page) || 1;
  const limit = 8;
  const offset = (currentPage - 1) * limit;

  // Lê o que o usuário digitou na URL E qual aba ele selecionou
  const currentSearch = typeof sp.search === 'string' ? sp.search : '';
  const currentView = sp.view === 'meus' ? 'meus' : 'todos'; 

  // Passa para o service COM o currentView para o filtro mágico acontecer!
  const data = await getDatasetsService(limit, offset, currentSearch, currentView);
  const datasets = data.items || [];
  const total = data.total || 0;

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="container mx-auto py-10 px-4 space-y-8">
      
      {/* NOVO CABEÇALHO:
        Mudamos para flex-col para forçar o título na linha de cima e os controles em baixo.
      */}
      <div className="flex flex-col gap-6 border-b border-gray-100 pb-8">
        
        {/* Linha 1: Títulos */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            Datasets
          </h1>
          <p className="text-gray-500 mt-2 text-lg">
            Gerencie e acompanhe o status de anonimização dos arquivos.
          </p>
        </div>

        {/* Linha 2: Controles (Seletor, Busca e Botão Novo) */}
        <div className="flex flex-col lg:flex-row gap-4 items-center w-full">
          
          {/* Seletor: Todos vs Meus (Agora mais largo com lg:w-[350px]) */}
          <div className="flex bg-gray-100 p-1 rounded-lg w-full lg:w-[350px] shrink-0 h-11">
            <Link 
              href={`/datasets?view=todos${currentSearch ? `&search=${currentSearch}` : ''}`} 
              className={`flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md transition-all ${currentView !== 'meus' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Todos os datasets
            </Link>
            <Link 
              href={`/datasets?view=meus${currentSearch ? `&search=${currentSearch}` : ''}`} 
              className={`flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md transition-all ${currentView === 'meus' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Meus datasets
            </Link>
          </div>

          {/* Barra de Pesquisa (Agora com flex-1 para esticar e preencher o meio) */}
          <form
            method="GET"
            action="/datasets"
            className="relative w-full flex-1 h-11"
          >
            <input type="hidden" name="view" value={currentView} />

            <input
              type="text"
              name="search"
              defaultValue={currentSearch}
              placeholder="Buscar dataset..."
              className="w-full h-full pl-11 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
            />
            <button
              type="submit"
              className="absolute left-1.5 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all cursor-pointer"
              title="Pesquisar"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* Botão Novo Dataset */}
          <Link
            href="/datasets/create"
            passHref
            className="w-full lg:w-auto shrink-0 h-11"
          >
            <Button className="w-full h-full bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all active:scale-95">
              <Plus className="mr-2 h-5 w-5" />
              Novo Dataset
            </Button>
          </Link>
        </div>
      </div>

      {/* Renderização do Estado Vazio ou do Grid de Cards */}
      {datasets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
          <div className="bg-white p-4 rounded-full shadow-sm mb-4">
            <Database className="h-8 w-8 text-gray-300" />
          </div>
          <h3 className="text-xl font-medium text-gray-900">
            Nenhum dataset encontrado
          </h3>
          <p className="text-gray-500 mt-1">
            {currentSearch
              ? `Não encontramos resultados para "${currentSearch}".`
              : 'Clique no botão acima para começar o upload do seu primeiro conjunto de dados.'}
          </p>
          {currentSearch && (
            <Link href={`/datasets?view=${currentView}`} className="mt-6">
              <Button variant="outline">Limpar busca</Button>
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {datasets.map((dataset) => (
              <DatasetCard key={dataset.id} dataset={dataset as any} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-10 border-t border-gray-100 mt-10">
              <Link
                href={`/datasets?page=${Math.max(1, currentPage - 1)}&view=${currentView}${currentSearch ? `&search=${currentSearch}` : ''}`}
                className={
                  currentPage === 1 ? 'pointer-events-none opacity-50' : ''
                }
              >
                <Button variant="outline" size="sm">
                  <ChevronLeft className="h-4 w-4 mr-2" /> Anterior
                </Button>
              </Link>

              <span className="text-sm font-medium text-gray-600">
                Página {currentPage} de {totalPages}
              </span>

              <Link
                href={`/datasets?page=${Math.min(totalPages, currentPage + 1)}&view=${currentView}${currentSearch ? `&search=${currentSearch}` : ''}`}
                className={
                  currentPage === totalPages
                    ? 'pointer-events-none opacity-50'
                    : ''
                }
              >
                <Button variant="outline" size="sm">
                  Próxima <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}