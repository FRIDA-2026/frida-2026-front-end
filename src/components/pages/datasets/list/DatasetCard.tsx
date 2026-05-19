import { Badge } from "@/components/ui/shadcn/badge";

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
    : "Desconhecido";

  // 1. Capturamos a URL do backend (buscando do .env ou forçando o localhost para desenvolvimento)
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  // 2. O truque mágico: Se tiver imagem, juntamos o servidor (8000) com o caminho (/static...).
  const placeholderImg = `https://placehold.co/600x400/f8fafc/94a3b8?text=Sem+Capa`;
  const bannerImage = dataset.image_url 
    ? `${backendUrl}${dataset.image_url}` 
    : placeholderImg;

  return (
    <div className="flex flex-col bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow h-full overflow-hidden">
      
      {/* Thumbnail / Capa do Dataset */}
      <div className="w-full h-40 bg-gray-100 border-b border-gray-100 relative shrink-0">
        <img 
          src={bannerImage} 
          alt={`Capa do dataset ${dataset.title}`} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 right-3">
          <Badge variant="outline" className="bg-white/90 text-green-700 border-green-200 backdrop-blur-sm shadow-sm">
            Ativo
          </Badge>
        </div>
      </div>

      {/* Corpo do Card */}
      <div className="p-5 flex flex-col flex-grow">
        
        <h3 className="font-semibold text-lg text-gray-900 line-clamp-2 mb-2" title={dataset.title}>
          {dataset.title}
        </h3>

        <p className="text-sm text-gray-500 line-clamp-3 mb-4">
          {dataset.abstract}
        </p>

        {dataset.keywords && dataset.keywords.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6 mt-auto">
            {dataset.keywords.map((kw, index) => (
              <span 
                key={index} 
                className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200"
              >
                {kw}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Enviado por</span>
            <span className="text-sm font-medium text-gray-700 truncate max-w-[120px]">{mainOwner}</span>
          </div>
          
          <button className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors">
            Detalhes &rarr;
          </button>
        </div>

      </div>
    </div>
  );
}