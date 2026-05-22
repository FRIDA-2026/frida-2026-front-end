interface DatasetCardProps {
  dataset: {
    id: number;
    title: string;
    abstract: string;
    keywords?: string[];
    image_url?: string | null;
    owners: { first_name: string; last_name: string }[];
    uploaded_by?: { first_name: string; last_name: string };
  };
}

export function DatasetCard({ dataset }: DatasetCardProps) {
  const mainOwner = dataset.owners?.[0] 
    ? `${dataset.owners[0].first_name} ${dataset.owners[0].last_name}`
    : "Unknown";

  // 1. Capture the backend URL (from .env or fallback to localhost for development)
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  // 2. The magic trick: If there's an image, we append the server URL to the static path.
  const placeholderImg = `https://placehold.co/600x400/f8fafc/94a3b8?text=No+Cover`;
  const bannerImage = dataset.image_url 
    ? `${backendUrl}${dataset.image_url}` 
    : placeholderImg;

  return (
    <div className="flex flex-col bg-card text-card-foreground rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow h-full overflow-hidden">
      
      {/* Thumbnail / Dataset Cover */}
      <div className="w-full h-40 bg-muted border-b border-border relative shrink-0">
        <img 
          src={bannerImage} 
          alt={`Cover of dataset ${dataset.title}`} 
          className="w-full h-full object-cover"
        />
      </div>

      {/* Card Body */}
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
            <span className="text-sm font-medium truncate max-w-[120px]">{mainOwner}</span>
          </div>
          
          <button className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
            Details &rarr;
          </button>
        </div>

      </div>
    </div>
  );
}