import { getDatasetsService } from '@/services/dataset/getDatasetsService';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/shadcn/table";
import { Badge } from "@/components/ui/shadcn/badge";

export default async function DatasetsListPage() {

  const response = await getDatasetsService();
  

  const datasets = response.items || [];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Datasets</h1>
        <p className="text-muted-foreground">
          Gerencie e acompanhe o status de anonimização dos arquivos.
        </p>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Título</TableHead>
              <TableHead>Resumo</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Enviado por</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {datasets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                  Nenhum dataset encontrado no sistema.
                </TableCell>
              </TableRow>
            ) : (
              datasets.map((dataset) => (
                <TableRow key={dataset.id}>
                  <TableCell className="font-medium">{dataset.title}</TableCell>
                  
                  {/* Truncando o texto longo para não quebrar o layout */}
                  <TableCell className="max-w-xs truncate" title={dataset.abstract}>
                    {dataset.abstract}
                  </TableCell>
                  
                  <TableCell>
                    {dataset.is_deleted ? (
                      <Badge variant="destructive">Deletado</Badge>
                    ) : (
                      <Badge variant="default">Ativo</Badge>
                    )}
                  </TableCell>
                  
                  <TableCell>
                    {dataset.uploaded_by.first_name} {dataset.uploaded_by.last_name}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}