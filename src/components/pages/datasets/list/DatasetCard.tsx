import { Badge } from "@/components/ui/shadcn/badge";

// 1. Atualizamos a tipagem para incluir as novidades do backend
interface DatasetCardProps {
  dataset: {
    id: number;
    title: string;
    abstract: string;
    keywords?: string[];      // O array de palavras-chave que injetamos via Swagger
    image_url?: string | null; // A imagem que pode ou não vir do banco
    owners: { first_name: string; last_name: string }[];
    uploaded_by?: { first_name: string; last_name: string };
  };
}

export function DatasetCard({ dataset }: DatasetCardProps) {
  const mainOwner = dataset.owners?.[0] 
    ? `${dataset.owners[0].first_name} ${dataset.owners[0].last_name}`
    : "Desconhecido";

  // Placeholder elegante caso o dataset ainda não tenha imagem própria
  const placeholderImg = `https://placehold.co/600x400/f8fafc/94a3b8?text=Sem+Capa`;
  const bannerImage = dataset.image_url || placeholderImg;

  return (
    // overflow-hidden garante que a imagem respeite as bordas arredondadas do card
    <div className="flex flex-col bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow h-full overflow-hidden">
      
      {/* Thumbnail / Capa do Dataset */}
      <div className="w-full h-40 bg-gray-100 border-b border-gray-100 relative shrink-0">
        {/* Usamos img padrão para evitar conflitos de domínio não configurado no Next Image */}
        <img 
          src={bannerImage} 
          alt={`Capa do dataset ${dataset.title}`} 
          className="w-full h-full object-cover"
        />
        {/* Badge flutuante em cima da imagem (opcional, mas fica lindo) */}
        <div className="absolute top-3 right-3">
          <Badge variant="outline" className="bg-white/90 text-green-700 border-green-200 backdrop-blur-sm shadow-sm">
            Ativo
          </Badge>
        </div>
      </div>

      {/* Corpo do Card (Agora com padding interno) */}
      <div className="p-5 flex flex-col flex-grow">
        
        {/* Título */}
        <h3 className="font-semibold text-lg text-gray-900 line-clamp-2 mb-2" title={dataset.title}>
          {dataset.title}
        </h3>

        {/* Resumo */}
        <p className="text-sm text-gray-500 line-clamp-3 mb-4">
          {dataset.abstract}
        </p>

        {/* Palavras-Chave (Tags) */}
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

        {/* Rodapé: Autores e Ações */}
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