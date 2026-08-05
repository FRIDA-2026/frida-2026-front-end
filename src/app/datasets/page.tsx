import { DatasetCard } from '@/components/pages/datasets/list/DatasetCard';
import { DatasetControls } from '@/components/pages/datasets/list/DatasetControls';
import { Button } from '@/components/ui/shadcn/button';
import { getDatasetsService } from '@/services/dataset/getDatasetsService';
import { guardAuthError } from '@/lib/nav/guardAuthError';
import { ChevronLeft, ChevronRight, Database } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';

export default async function DatasetsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;

  const parsedPage = Number(sp.page);
  const currentPage = Number.isFinite(parsedPage) ? Math.max(1, parsedPage) : 1;
  const limit = 9;
  const offset = (currentPage - 1) * limit;

  const currentSearch = typeof sp.search === 'string' ? sp.search : '';
  const currentView = sp.view === 'mine' ? 'mine' : 'all';

  const targetStatus = currentView === 'all' ? 'processed' : undefined;

  let data: Awaited<ReturnType<typeof getDatasetsService>>;

  try {
    data = await getDatasetsService(
      limit,
      offset,
      currentSearch,
      currentView,
      targetStatus,
    );
  } catch (error) {
    guardAuthError(error);
  }
  const datasets = data.items || [];
  const total = data.total || 0;
  const totalPages = Math.ceil(total / limit);

  const getPageUrl = (page: number) => {
    const params = new URLSearchParams();
    if (page > 1) params.set('page', page.toString());
    if (currentView === 'mine') params.set('view', 'mine');
    if (currentSearch) params.set('search', currentSearch);

    const qs = params.toString();
    return qs ? `/datasets?${qs}` : '/datasets';
  };

  return (
    <div className="space-y-8 text-foreground">
      <div className="flex flex-col gap-6 border-b border-border pb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Datasets</h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Manage and track the anonymization status of your files.
          </p>
        </div>

        <Suspense fallback={<div className="h-11" />}>
          <DatasetControls
            currentView={currentView}
            currentSearch={currentSearch}
          />
        </Suspense>
      </div>

      {datasets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-muted/50 rounded-2xl border-2 border-dashed border-border">
          <div className="bg-background p-4 rounded-full shadow-sm mb-4">
            <Database className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-medium">No datasets found</h3>
          <p className="text-muted-foreground mt-1">
            {currentSearch
              ? `We couldn't find any results for "${currentSearch}".`
              : 'Click the button above to start uploading your first dataset.'}
          </p>
          {currentSearch && (
            <Button asChild variant="outline" className="mt-6">
              <Link href={`/datasets?view=${currentView}`}>Clear search</Link>
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
            {datasets.map((dataset) => (
              <DatasetCard key={dataset.id} dataset={dataset} />
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 pt-10 border-t border-border mt-10">
            <Button
              asChild
              variant="outline"
              size="sm"
              className={
                currentPage === 1
                  ? 'pointer-events-none opacity-50'
                  : 'cursor-pointer'
              }
            >
              <Link href={getPageUrl(Math.max(1, currentPage - 1))}>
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
              className={
                currentPage === totalPages
                  ? 'pointer-events-none opacity-50'
                  : 'cursor-pointer'
              }
            >
              <Link href={getPageUrl(Math.min(totalPages, currentPage + 1))}>
                Next <ChevronRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
