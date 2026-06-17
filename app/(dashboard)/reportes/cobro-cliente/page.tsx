import { redirect } from "next/navigation";
import { getCurrentUserRole } from "@/lib/auth";
import { getViajes } from "@/app/actions/viajes";
import { getClientes } from "@/app/actions/clientes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CsvExportButton } from "@/components/reports/csv-export-button";
import { PdfExportButton } from "@/components/reports/pdf-export-button";
import { generateReportHtml } from "@/lib/utils/reports";
import { formatDate, formatCurrency, formatNumber } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

interface SearchParams {
  clienteId?: string;
  desde?: string;
  hasta?: string;
}

export default async function CobroClientePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const role = await getCurrentUserRole();
  if (role !== "admin") {
    redirect("/");
  }

  const params = await searchParams;
  const clienteId = params.clienteId?.trim() || "";
  const desde = params.desde?.trim() || "";
  const hasta = params.hasta?.trim() || "";

  const [viajes, clientes] = await Promise.all([
    getViajes({
      clienteId: clienteId || undefined,
      desde: desde || undefined,
      hasta: hasta || undefined,
    }),
    getClientes(),
  ]);

  const selectedCliente = clientes.find((c) => c.id === clienteId);

  const totalTarifa = viajes.reduce(
    (sum, v) => sum + (v.tarifa_cliente ?? 0),
    0
  );

  const filters = [
    selectedCliente
      ? `Cliente: ${selectedCliente.nombre}`
      : "Cliente: Todos",
    desde ? `Desde: ${formatDate(desde)}` : null,
    hasta ? `Hasta: ${formatDate(hasta)}` : null,
  ].filter((f): f is string => Boolean(f));

  const pdfRows = viajes.map((v) => [
    formatDate(v.fecha),
    v.numero_conduce,
    v.cliente?.nombre ?? "—",
    v.camion?.ficha ?? "—",
    v.suplidor?.nombre ?? "—",
    v.cliente?.nombre ?? "—",
    formatNumber(v.volumen_despachado_m3, 2),
    formatNumber(v.distancia_km, 2),
    formatCurrency(v.tarifa_cliente),
    formatCurrency(v.tarifa_cliente),
  ]);

  const reportHtml = generateReportHtml({
    title: "Cobro al Cliente",
    subtitle: selectedCliente?.nombre ?? "Todos los clientes",
    filters,
    headers: [
      "Fecha",
      "Conduce",
      "Cliente",
      "Camión",
      "Origen",
      "Destino",
      "m³",
      "Distancia (km)",
      "Tarifa cliente",
      "Total",
    ],
    rows: pdfRows,
    totals: [
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "Total",
      formatCurrency(totalTarifa),
    ],
    generatedAt: formatDate(new Date().toISOString()),
  });

  const csvRows = viajes.map((v) => ({
    Fecha: formatDate(v.fecha),
    Conduce: v.numero_conduce,
    Cliente: v.cliente?.nombre ?? "—",
    Camión: v.camion?.ficha ?? "—",
    Origen: v.suplidor?.nombre ?? "—",
    Destino: v.cliente?.nombre ?? "—",
    "m³": formatNumber(v.volumen_despachado_m3, 2),
    "Distancia (km)": formatNumber(v.distancia_km, 2),
    "Tarifa cliente": formatCurrency(v.tarifa_cliente),
    Total: formatCurrency(v.tarifa_cliente),
  }));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Cobro al cliente</h1>
        <p className="text-sm text-muted-foreground">
          Detalle de viajes y tarifas por cliente y período.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="flex flex-wrap items-end gap-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Cliente</label>
              <Select name="clienteId" defaultValue={clienteId}>
                <SelectTrigger className="w-56">
                  <SelectValue placeholder="Todos los clientes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos los clientes</SelectItem>
                  {clientes.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Desde</label>
              <Input type="date" name="desde" defaultValue={desde} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Hasta</label>
              <Input type="date" name="hasta" defaultValue={hasta} />
            </div>
            <Button type="submit">Filtrar</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Resultados</CardTitle>
          <div className="flex items-center gap-2">
            <CsvExportButton
              rows={csvRows}
              filename={`cobro-cliente-${desde || "inicio"}-${hasta || "fin"}.csv`}
            />
            <PdfExportButton
              html={reportHtml}
              filename={`cobro-cliente-${desde || "inicio"}-${hasta || "fin"}.pdf`}
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Conduce</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Camión</TableHead>
                  <TableHead>Origen</TableHead>
                  <TableHead>Destino</TableHead>
                  <TableHead className="text-right">m³</TableHead>
                  <TableHead className="text-right">Distancia (km)</TableHead>
                  <TableHead className="text-right">Tarifa cliente</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {viajes.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={10}
                      className="text-center text-muted-foreground"
                    >
                      No hay viajes que coincidan con los filtros
                    </TableCell>
                  </TableRow>
                ) : (
                  viajes.map((v) => (
                    <TableRow key={v.id}>
                      <TableCell>{formatDate(v.fecha)}</TableCell>
                      <TableCell>{v.numero_conduce}</TableCell>
                      <TableCell>{v.cliente?.nombre}</TableCell>
                      <TableCell>{v.camion?.ficha}</TableCell>
                      <TableCell>{v.suplidor?.nombre}</TableCell>
                      <TableCell>{v.cliente?.nombre}</TableCell>
                      <TableCell className="text-right">
                        {formatNumber(v.volumen_despachado_m3, 2)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatNumber(v.distancia_km, 2)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(v.tarifa_cliente)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(v.tarifa_cliente)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
                {viajes.length > 0 && (
                  <TableRow className="font-semibold bg-muted/50">
                    <TableCell colSpan={8}>Total</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(totalTarifa)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(totalTarifa)}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
