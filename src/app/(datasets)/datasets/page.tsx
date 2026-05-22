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

  const currentSearch = typeof sp.search === 'string' ? sp.search : '';
  const currentView = sp.view === 'mine' ? 'mine' : 'all'; 

  const data = await getDatasetsService(limit, offset, currentSearch, currentView);
  const datasets = data.items || [];
  const total = data.total || 0;

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="container mx-auto py-10 px-4 space-y-8 text-foreground">
      
      <div className="flex flex-col gap-6 border-b border-border pb-8">
        
        {/* Row 1: Titles */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Datasets
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Manage and track the anonymization status of your files.
          </p>
        </div>

        {/* Row 2: Controls (Selector, Search, and New Button) */}
        <div className="flex flex-col lg:flex-row gap-4 items-center w-full">
          
          {/* Selector: All vs Mine - AGORA USANDO A VARIÁVEL PRIMARY */}
          <div className="flex bg-muted p-1 rounded-lg w-full lg:w-[350px] shrink-0 h-11 border border-border">
            <Link 
              href={`/datasets?view=all${currentSearch ? `&search=${currentSearch}` : ''}`} 
              className={`flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md transition-all ${
                currentView !== 'mine' 
                  ? 'bg-primary text-primary-foreground shadow-sm font-semibold' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              All datasets
            </Link>
            <Link 
              href={`/datasets?view=mine${currentSearch ? `&search=${currentSearch}` : ''}`} 
              className={`flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md transition-all ${
                currentView === 'mine' 
                  ? 'bg-primary text-primary-foreground shadow-sm font-semibold' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              My datasets
            </Link>
          </div>

          {/* Search Bar */}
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
              placeholder="Search dataset..."
              className="w-full h-full pl-11 pr-4 py-2 border border-input bg-background rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all shadow-sm"
            />
            <button
              type="submit"
              className="absolute left-1.5 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-primary hover:bg-accent rounded-md transition-all cursor-pointer"
              title="Search"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* New Dataset Button */}
          <Link
            href="/datasets/create"
            passHref
            className="w-full lg:w-auto shrink-0 h-11"
          >
            <Button className="w-full h-full shadow-md transition-all active:scale-95">
              <Plus className="mr-2 h-5 w-5" />
              New Dataset
            </Button>
          </Link>
        </div>
      </div>

      {/* Empty State or Card Grid Render */}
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
            <Link href={`/datasets?view=${currentView}`} className="mt-6">
              <Button variant="outline">Clear search</Button>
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
            <div className="flex items-center justify-center gap-4 pt-10 border-t border-border mt-10">
              <Link
                href={`/datasets?page=${Math.max(1, currentPage - 1)}&view=${currentView}${currentSearch ? `&search=${currentSearch}` : ''}`}
                className={
                  currentPage === 1 ? 'pointer-events-none opacity-50' : ''
                }
              >
                <Button variant="outline" size="sm">
                  <ChevronLeft className="h-4 w-4 mr-2" /> Previous
                </Button>
              </Link>

              <span className="text-sm font-medium text-muted-foreground">
                Page {currentPage} of {totalPages}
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
                  Next <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}