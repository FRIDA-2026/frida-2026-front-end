import { getDatasetsService } from '@/services/dataset/getDatasetsService';
import { DatasetCard } from '@/components/pages/datasets/list/DatasetCard';
import { DatasetControls } from '@/components/pages/datasets/list/DatasetControls';
import Link from 'next/link';
import { Button } from '@/components/ui/shadcn/button';
import { Database, ChevronLeft, ChevronRight } from 'lucide-react';

export default async function DatasetsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  
  const parsedPage = Number(sp.page);
  const currentPage = Number.isFinite(parsedPage) ? Math.max(1, parsedPage) : 1;
  const limit = 8;
  const offset = (currentPage - 1) * limit;

  const currentSearch = typeof sp.search === 'string' ? sp.search : '';
  const currentView = sp.view === 'mine' ? 'mine' : 'all'; 

  const searchSuffix = currentSearch ? `&search=${encodeURIComponent(currentSearch)}` : '';

  const data = await getDatasetsService(limit, offset, currentSearch, currentView);
  const datasets = data.items || [];
  const total = data.total || 0;

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="container py-10 px-4 space-y-8 text-foreground max-w-7xl mx-auto">
      <div className="flex flex-col gap-6 border-b border-border pb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Datasets
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Manage and track the anonymization status of your files.
          </p>
        </div>


        <DatasetControls 
          currentView={currentView} 
          currentSearch={currentSearch} 
          searchSuffix={searchSuffix} 
        />
      </div>

      {datasets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-muted/50 rounded-2xl border-2 border-dashed border-border">
          <div className="bg-background p-4 rounded-full shadow-sm mb-4">
            <Database className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-medium">
            No datasets found
          </h3>
          <p className="text-muted-foreground mt-1">
            {currentSearch
              ? `We couldn't find any results for "${currentSearch}".`
              : 'Click the button above to start uploading your first dataset.'}
          </p>
          {currentSearch && (
            <Button asChild variant="outline" className="mt-6">
              <Link href={`/datasets?view=${currentView}`}>
                Clear search
              </Link>
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {datasets.map((dataset) => (
              <DatasetCard key={dataset.id} dataset={dataset} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-10 border-t border-border mt-10">
              <Button 
                asChild 
                variant="outline" 
                size="sm"
                className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
              >
                <Link href={`/datasets?page=${Math.max(1, currentPage - 1)}&view=${currentView}${searchSuffix}`}>
                  <ChevronLeft className="h-4 w-4 mr-2" /> Previous
                </Link>
              </Button>

              <span className="text-sm font-medium text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>

              <Button 
                asChild 
                variant="outline" 
                size="sm"
                className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
              >
                <Link href={`/datasets?page=${Math.min(totalPages, currentPage + 1)}&view=${currentView}${searchSuffix}`}>
                  Next <ChevronRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}