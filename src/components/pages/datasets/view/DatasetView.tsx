'use client';

import Header from '@/components/pages/datasets/create/Header';
import { useAuth } from '@/contexts/AuthContext';
import { resolveDisplayMethod } from '@/lib/utils';
import { DatasetStatus } from '@/models/dataset/DatasetStatus';
import type { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';
import DatasetPreview from './DatasetPreview';
import DatasetProgress from './DatasetProgress';
import DatasetSidebar from './DatasetSidebar';
import FormatBadge from './FormatBadge';

type Props = {
  dataset: GetDatasetResponse;
  allowedDownloadFormats?: string[];
};

export default function DatasetView({
  dataset,
  allowedDownloadFormats,
}: Props) {
  const displayMethod = resolveDisplayMethod(dataset);
  const auth = useAuth();

  return (
    <div className="flex flex-col gap-5">
      <Header
        title="Dataset Details"
        description="Review the dataset metadata, status and processing details."
      />

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main content */}
        <div className="flex-1 min-w-0 space-y-8">
          {/* Metadata card */}
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            {/* Title */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-2xl font-bold tracking-tight break-words min-w-0 flex-1">
                {dataset.title}
              </h2>
              {dataset.status !== DatasetStatus.metadata_only && (
                <div className="flex items-center gap-2 text-muted-foreground shrink-0">
                  <span className="text-xs font-light">Original Format:</span>
                  <FormatBadge format={dataset.original_format} />
                </div>
              )}
            </div>

            {/* Abstract */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Abstract
              </h3>
              <p className="text-sm text-foreground leading-relaxed break-words whitespace-pre-wrap">
                {dataset.abstract}
              </p>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Description
              </h3>
              <p className="text-sm text-foreground leading-relaxed break-words whitespace-pre-wrap">
                {dataset.description}
              </p>
            </div>

            {/* Keywords */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Keywords · {dataset.keywords.length}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {dataset.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-secondary text-secondary-foreground border border-border"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            {/* Owners */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Owners · {dataset.owners.length}
              </h3>
              <div className="flex flex-wrap gap-2">
                {dataset.owners.map((owner, i) => (
                  <div
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted text-sm"
                  >
                    <span className="font-medium">
                      {owner.first_name} {owner.last_name}
                    </span>
                    {owner.orcid_id && (
                      <span className="text-xs text-muted-foreground font-mono">
                        {owner.orcid_id}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Method */}
            {displayMethod !== '—' && (
              <div className="pt-2 border-t border-border">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  Method
                </h3>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                  {displayMethod}
                </span>
              </div>
            )}
          </div>

          {dataset.status === DatasetStatus.processed && (
            <section>
              <DatasetPreview datasetId={dataset.id} />
            </section>
          )}

          {dataset.status === DatasetStatus.processing && (
            <section>
              <DatasetProgress datasetId={dataset.id} />
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <DatasetSidebar
            dataset={dataset}
            isOwner={dataset.uploaded_by?.id === auth?.user?.id}
            allowedDownloadFormats={allowedDownloadFormats}
          />
        </div>
      </div>
    </div>
  );
}
