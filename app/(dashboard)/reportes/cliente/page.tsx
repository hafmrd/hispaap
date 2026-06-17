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

export default async function ClienteReportPage({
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

  const totalViajes = viajes.length;
  const totalM3 = viajes.reduce(
    (sum, v) => sum + (v.volumen_despachado_m3 ?? 0),
    0
  );
  const totalRD = viajes.reduce(
    (sum, v) => sum + (v.tarifa_cliente ?? 0),
    0
  );

  const filters = [
    selectedCliente
      ? `Cliente: ${selectedCliente.nombre}`
      : "Cliente: No seleccionado",
    desde ? `Desde: ${formatDate(desde)}` : null,
    hasta ? `Hasta: ${formatDate(hasta)}` : null,
  ].filter((f): f is string => Boolean(f));

  const pdfRows = viajes.map((v) => [
    formatDate(v.fecha),
    v.numero_conduce,
    v.camion?.ficha ?? "—",
    v.chofer
      ? `${v.chofer.nombre ?? ""} ${v.chofer.apellido ?? ""}`.trim()
      : "—",
    v.suplidor?.nombre ?? "—",
    formatNumber(v.volumen_despachado_m3, 2),
    formatNumber(v.distancia_km, 2),
    formatCurrency(v.tarifa_cliente),
  ]);

  const reportHtml = generateReportHtml({
    title: "Reporte Individual por Cliente",
    subtitle: selectedCliente?.nombre ?? "Seleccione un cliente",
    filters,
    headers: [
      "Fecha",
      "Conduce",
      "Camión",
      "Chofer",
      "Origen",
      "m³",
      "Distancia (km)",
      "Tarifa cliente",
    ],
    rows: pdfRows,
    generatedAt: formatDate(new Date().toISOString()),
  });

  const csvRows = viajes.map((v) => ({
    Fecha: formatDate(v.fecha),
    Conduce: v.numero_conduce,
    Camión: v.camion?.ficha ?? "—",
    Chofer: v.chofer
      ? `${v.chofer.nombre ?? ""} ${v.chofer.apellido ?? ""}`.trim()
      : "—",
    Origen: v.suplidor?.nombre ?? "—",
    "m³": formatNumber(v.volumen_despachado_m3, 2),
    "Distancia (km)": formatNumber(v.distancia_km, 2),
    "Tarifa cliente": formatCurrency(v.tarifa_cliente),
  }));

  const hasCliente = Boolean(clienteId);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Reporte individual por cliente</h1>
        <p className="text-sm text-muted-foreground">
          Resumen detallado de un cliente en un período.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="flex flex-wrap items-end gap-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Cliente *</label>
              <Select name="clienteId" defaultValue={clienteId}>
                <SelectTrigger className="w-56">
                  <SelectValue placeholder="Seleccione un cliente" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Seleccione un cliente</SelectItem>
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

      {!hasCliente ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Seleccione un cliente para generar el reporte.
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total viajes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">{totalViajes}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total m³
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">
                  {formatNumber(totalM3, 2)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total RD$
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">
                  {formatCurrency(totalRD)}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Detalle</CardTitle>
              <div className="flex items-center gap-2">
                <CsvExportButton
                  rows={csvRows}
                  filename={`cliente-${clienteId}-${desde || "inicio"}-${hasta || "fin"}.csv`}
                />
                <PdfExportButton
                  html={reportHtml}
                  filename={`cliente-${clienteId}-${desde || "inicio"}-${hasta || "fin"}.pdf`}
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
                      <TableHead>Camión</TableHead>
                      <TableHead>Chofer</TableHead>
                      <TableHead>Origen</TableHead>
                      <TableHead className="text-right">m³</TableHead>
                      <TableHead className="text-right">Distancia (km)</TableHead>
                      <TableHead className="text-right">Tarifa cliente</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {viajes.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={8}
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
                          <TableCell>{v.camion?.ficha}</TableCell>
                          <TableCell>
                            {v.chofer?.nombre} {v.chofer?.apellido}
                          </TableCell>
                          <TableCell>{v.suplidor?.nombre}</TableCell>
                          <TableCell className="text-right">
                            {formatNumber(v.volumen_despachado_m3, 2)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatNumber(v.distancia_km, 2)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(v.tarifa_cliente)}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
