'use client';

import { Database, Trash2 } from 'lucide-react';
import { useCallback } from 'react';

import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import { CardListPage } from '@/components/ui/pages/CardListPage';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

interface ExampleDataset {
  id: number;
  title: string;
  abstract: string;
  status: string;
  keywords: string[];
  uploader: string;
}

const statusConfig: Record<
  string,
  {
    label: string;
    variant: 'default' | 'secondary' | 'destructive' | 'outline';
    tooltip: string;
  }
> = {
  completed: {
    label: 'Completed',
    variant: 'default',
    tooltip: 'Dataset has been fully processed',
  },
  processing: {
    label: 'Processing',
    variant: 'secondary',
    tooltip: 'Anonymization is in progress',
  },
  metadata_only: {
    label: 'Waiting',
    variant: 'outline',
    tooltip: 'Awaiting file upload',
  },
};

const keywordPool = [
  'medicine',
  'imaging',
  'radiology',
  'pipeline',
  'data',
  'public',
  'private',
  'test',
];

function fetchDatasets(): { items: ExampleDataset[]; total: number } {
  const all = Array.from({ length: 30 }, (_, i) => ({
    id: i + 1,
    title: `Example Dataset ${i + 1}`,
    abstract:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    status:
      i % 4 === 0 ? 'processing' : i % 4 === 2 ? 'metadata_only' : 'completed',
    keywords: [keywordPool[i % keywordPool.length]],
    uploader: i % 3 === 0 ? 'Admin' : `User ${(i % 10) + 1}`,
  }));
  return { items: all, total: all.length };
}

function DatasetCard({
  dataset,
  currentUser,
  onDelete,
}: {
  dataset: ExampleDataset;
  currentUser: string;
  onDelete: (dataset: ExampleDataset) => void;
}) {
  const cfg = statusConfig[dataset.status] ?? {
    label: dataset.status,
    variant: 'outline' as const,
    tooltip: dataset.status,
  };
  const canDelete = dataset.uploader === currentUser;

  return (
    <div className="flex flex-col bg-card text-card-foreground rounded-xl border border-border shadow-sm transition-shadow h-full overflow-hidden">
      <div className="w-full h-40 bg-muted border-b border-border relative shrink-0 flex items-center justify-center overflow-hidden rounded-t-xl">
        <div className="absolute top-3 right-3 z-10">
          <Badge variant={cfg.variant} tooltip={cfg.tooltip}>
            {cfg.label}
          </Badge>
        </div>
        <Database className="h-10 w-10 text-muted-foreground/40" />
      </div>

      <div className="p-5 flex flex-col grow">
        <h3
          className="font-semibold text-lg line-clamp-2 mb-2"
          title={dataset.title}
        >
          {dataset.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
          {dataset.abstract}
        </p>

        {dataset.keywords.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6 mt-auto">
            {dataset.keywords.map((kw, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-secondary text-secondary-foreground border border-border"
              >
                {kw}
              </span>
            ))}
          </div>
        )}

        <div className="flex justify-between pt-4 border-t border-border mt-auto gap-2 min-w-0">
          <div className="flex flex-col min-w-0 flex-1 overflow-hidden">
            <span className="text-xs sm:text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
              Uploaded by
            </span>
            <span
              className="text-sm font-medium truncate"
              title={dataset.uploader}
            >
              {dataset.uploader}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {dataset.status === 'metadata_only' && (
              <Button
                asChild
                variant="default"
                size="sm"
                className="transition-colors hover:border-brand-dark hover:bg-card bg-card border border-brand text-brand hover:text-brand-dark flex items-center gap-1"
              >
                <Link href={`/datasets/${dataset.id}/anonymization`}>
                  Anonymize
                </Link>
              </Button>
            )}

            <Button
              asChild
              variant="outline"
              size="sm"
              className="transition-colors hover:bg-brand-dark bg-brand text-white hover:text-white"
            >
              <Link href={`/datasets/${dataset.id}`}>Details</Link>
            </Button>

            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete(dataset)}
                className="inline-flex items-center justify-center rounded-md p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                aria-label={`Delete ${dataset.title}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CardListExamplePage() {
  const { items, total } = fetchDatasets();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();

  const currentView = searchParams?.get('view') ?? 'all';
  const currentUser = 'Admin';

  const handleDelete = useCallback(
    (dataset: ExampleDataset) => {
      if (
        window.confirm(`Are you sure you want to delete "${dataset.title}"?`)
      ) {
        toast.success(`"${dataset.title}" has been deleted.`);
      }
    },
    [toast],
  );

  return (
    <Suspense fallback={<div>Loading list...</div>}>
      <CardListPage
        title="Datasets"
        subtitle="Paginated card grid with search and view toggle."
        backHref="/examples"
        items={items}
        renderCard={(dataset) => (
          <DatasetCard
            dataset={dataset}
            currentUser={currentUser}
            onDelete={handleDelete}
          />
        )}
        total={total}
        searchable
        searchPlaceholder="Search datasets..."
        viewToggle={{
          active: currentView,
          options: [
            { label: 'All', value: 'all' },
            { label: 'Mine', value: 'mine' },
          ],
          onChange: (value) => {
            const params = new URLSearchParams(searchParams?.toString() ?? '');
            params.set('view', value);
            if (value === 'all') params.delete('view');
            router.replace(`${pathname}?${params.toString()}`, {
              scroll: false,
            });
          },
        }}
        newItemHref="/datasets/create"
        newItemLabel="New Dataset"
        emptyState={{
          icon: Database,
          title: 'No datasets found',
          description: 'Create your first dataset to get started.',
        }}
      />
    </Suspense>
  );
}
