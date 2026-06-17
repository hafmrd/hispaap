import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default function ReportesPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Reportes</h1>
      <Card>
        <CardHeader>
          <CardTitle>Próxima fase</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Los reportes con filtros, exportación CSV y PDF se implementarán en
            la siguiente fase. Esperando validación del enfoque.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
