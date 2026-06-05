import Link from "next/link";
import Image from "next/image";
import { Database } from "lucide-react";
import { GetDatasetResponse } from "@/models/dataset/GetDatasetResponse";
import { Button } from "@/components/ui/shadcn/button";

interface DatasetCardProps {
  dataset: GetDatasetResponse;
}

export function DatasetCard({ dataset }: DatasetCardProps) {
  const uploader = dataset.uploaded_by
    ? `${dataset.uploaded_by.first_name} ${dataset.uploaded_by.last_name}`
    : "Unknown";


  const rawBackendUrl = process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV !== 'production' ? 'http://localhost:8000' : '');
  const cleanBackendUrl = rawBackendUrl.replace(/\/$/, '');


  let safeImageUrl = dataset.image_url || '';
  if (safeImageUrl.includes('host.docker.internal')) {
    safeImageUrl = safeImageUrl.replace('host.docker.internal', 'localhost');
  }


  const bannerImage = safeImageUrl 
    ? /^https?:\/\//i.test(safeImageUrl) 
      ? safeImageUrl 
      : `${cleanBackendUrl}${safeImageUrl.startsWith('/') ? '' : '/'}${safeImageUrl}`
    : null;

  return (
    <div className="flex flex-col bg-card text-card-foreground rounded-xl border border-border shadow-sm hover:shadow-lg cursor-pointer transition-shadow h-full overflow-hidden relative">
      
      <div className="w-full h-40 bg-muted border-b border-border relative shrink-0 flex items-center justify-center overflow-hidden">
        {bannerImage ? (
          <Image 
            src={bannerImage} 
            alt={`Cover of dataset ${dataset.title}`} 
            fill
            className="object-cover"
            unoptimized={true} 
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-muted-foreground opacity-50">
            <Database className="h-10 w-10 mb-2" />
            <span className="text-xs font-medium uppercase tracking-wider">No Cover</span>
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <h3 className="font-semibold text-lg line-clamp-2 mb-2" title={dataset.title}>
          {dataset.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
          {dataset.abstract}
        </p>

        {dataset.keywords && dataset.keywords.length > 0 && (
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

        <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
          <div className="flex flex-col">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Uploaded by</span>
            <span className="text-sm font-medium truncate max-w-[120px]" title={uploader}>
              {uploader}
            </span>
          </div>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="transition-colors hover:bg-[#004EB5] bg-[#005FC9] text-white hover:text-white"
          >
            <Link
              href={`/datasets/${dataset.id}/download`}
              aria-label={`View details for ${dataset.title}`}
            >
              Details &rarr;
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}