import { redirect } from "next/navigation";
import { getCurrentUserRole } from "@/lib/auth";
import { getCombustible } from "@/app/actions/combustible";
import { getCamiones } from "@/app/actions/camiones";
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
import { formatDate, formatNumber } from "@/lib/utils/format";
import type { Combustible } from "@/types/database";

export const dynamic = "force-dynamic";

type Agrupacion = "detalle" | "dia" | "camion" | "general";

interface SearchParams {
  camionId?: string;
  desde?: string;
  hasta?: string;
  agrupacion?: Agrupacion;
}

interface DetalleRow {
  id: string;
  fecha: string;
  camion: string;
  galones: number;
}

export default async function CombustibleReportPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const role = await getCurrentUserRole();
  if (role !== "admin") {
    redirect("/");
  }

  const params = await searchParams;
  const camionId = params.camionId?.trim() || "";
  const desde = params.desde?.trim() || "";
  const hasta = params.hasta?.trim() || "";
  const agrupacion: Agrupacion = params.agrupacion ?? "detalle";

  const [combustible, camiones] = await Promise.all([
    getCombustible({
      camionId: camionId || undefined,
      desde: desde || undefined,
      hasta: hasta || undefined,
    }),
    getCamiones(true),
  ]);

  const selectedCamion = camiones.find((c) => c.id === camionId);
  const totalGalones = combustible.reduce(
    (sum, c) => sum + (c.galones ?? 0),
    0
  );

  const filters = [
    selectedCamion
      ? `Camión: ${selectedCamion.ficha}`
      : "Camión: Todos",
    desde ? `Desde: ${formatDate(desde)}` : null,
    hasta ? `Hasta: ${formatDate(hasta)}` : null,
    `Agrupación: ${agrupacion}`,
  ].filter((f): f is string => Boolean(f));

  let tableHeaders: string[] = [];
  let pdfRows: (string | number)[][] = [];
  let csvRows: Record<string, string | number>[] = [];
  let hasRows = false;

  const formatRow = (c: Combustible): DetalleRow => ({
    id: c.id,
    fecha: c.fecha,
    camion: c.camion?.ficha ?? "—",
    galones: c.galones ?? 0,
  });

  switch (agrupacion) {
    case "detalle": {
      const rows = combustible.map(formatRow);
      hasRows = rows.length > 0;
      tableHeaders = ["Fecha", "Camión", "Galones"];
      pdfRows = rows.map((r) => [
        formatDate(r.fecha),
        r.camion,
        formatNumber(r.galones, 2),
      ]);
      csvRows = rows.map((r) => ({
        Fecha: formatDate(r.fecha),
        Camión: r.camion,
        Galones: formatNumber(r.galones, 2),
      }));
      break;
    }
    case "dia": {
      const grouped = new Map<string, number>();
      for (const c of combustible) {
        const fecha = c.fecha;
        grouped.set(fecha, (grouped.get(fecha) ?? 0) + (c.galones ?? 0));
      }
      const rows = Array.from(grouped.entries())
        .map(([fecha, galones]) => ({ fecha, galones }))
        .sort((a, b) => a.fecha.localeCompare(b.fecha));
      hasRows = rows.length > 0;
      tableHeaders = ["Fecha", "Galones"];
      pdfRows = rows.map((r) => [formatDate(r.fecha), formatNumber(r.galones, 2)]);
      csvRows = rows.map((r) => ({
        Fecha: formatDate(r.fecha),
        Galones: formatNumber(r.galones, 2),
      }));
      break;
    }
    case "camion": {
      const grouped = new Map<string, number>();
      for (const c of combustible) {
        const key = c.camion?.ficha ?? "—";
        grouped.set(key, (grouped.get(key) ?? 0) + (c.galones ?? 0));
      }
      const rows = Array.from(grouped.entries())
        .map(([camion, galones]) => ({ camion, galones }))
        .sort((a, b) => a.camion.localeCompare(b.camion));
      hasRows = rows.length > 0;
      tableHeaders = ["Camión", "Galones"];
      pdfRows = rows.map((r) => [r.camion, formatNumber(r.galones, 2)]);
      csvRows = rows.map((r) => ({
        Camión: r.camion,
        Galones: formatNumber(r.galones, 2),
      }));
      break;
    }
    case "general": {
      hasRows = combustible.length > 0;
      tableHeaders = ["Concepto", "Galones"];
      pdfRows = [["Total Galones", formatNumber(totalGalones, 2)]];
      csvRows = [{ Concepto: "Total Galones", Galones: formatNumber(totalGalones, 2) }];
      break;
    }
  }

  const pdfTotals: (string | number)[] | undefined =
    agrupacion === "general"
      ? undefined
      : agrupacion === "detalle"
        ? ["Total", "", formatNumber(totalGalones, 2)]
        : ["Total", formatNumber(totalGalones, 2)];

  const reportHtml = generateReportHtml({
    title: "Reporte de Combustible",
    subtitle: `Agrupación: ${agrupacion}`,
    filters,
    headers: tableHeaders,
    rows: pdfRows,
    totals: pdfTotals,
    generatedAt: formatDate(new Date().toISOString()),
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Combustible</h1>
        <p className="text-sm text-muted-foreground">
          Registros por camión, por día y general.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="flex flex-wrap items-end gap-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Camión</label>
              <Select name="camionId" defaultValue={camionId}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos</SelectItem>
                  {camiones.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.ficha}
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
            <div className="space-y-2">
              <label className="text-sm font-medium">Agrupación</label>
              <Select name="agrupacion" defaultValue={agrupacion}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Seleccione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="detalle">Detalle</SelectItem>
                  <SelectItem value="dia">Por día</SelectItem>
                  <SelectItem value="camion">Por camión</SelectItem>
                  <SelectItem value="general">General</SelectItem>
                </SelectContent>
              </Select>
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
              filename={`combustible-${agrupacion}-${desde || "inicio"}-${hasta || "fin"}.csv`}
            />
            <PdfExportButton
              html={reportHtml}
              filename={`combustible-${agrupacion}-${desde || "inicio"}-${hasta || "fin"}.pdf`}
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {tableHeaders.map((h) => (
                    <TableHead
                      key={h}
                      className={
                        h === "Galones" ? "text-right" : ""
                      }
                    >
                      {h}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {!hasRows ? (
                  <TableRow>
                    <TableCell
                      colSpan={tableHeaders.length}
                      className="text-center text-muted-foreground"
                    >
                      No hay registros que coincidan con los filtros
                    </TableCell>
                  </TableRow>
                ) : (
                  <>
                    {agrupacion === "detalle" &&
                      combustible.map((c) => (
                        <TableRow key={c.id}>
                          <TableCell>{formatDate(c.fecha)}</TableCell>
                          <TableCell>{c.camion?.ficha}</TableCell>
                          <TableCell className="text-right">
                            {formatNumber(c.galones, 2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    {agrupacion === "dia" &&
                      (() => {
                        const grouped = new Map<string, number>();
                        for (const c of combustible) {
                          grouped.set(
                            c.fecha,
                            (grouped.get(c.fecha) ?? 0) + (c.galones ?? 0)
                          );
                        }
                        return Array.from(grouped.entries())
                          .sort((a, b) => a[0].localeCompare(b[0]))
                          .map(([fecha, galones]) => (
                            <TableRow key={fecha}>
                              <TableCell>{formatDate(fecha)}</TableCell>
                              <TableCell className="text-right">
                                {formatNumber(galones, 2)}
                              </TableCell>
                            </TableRow>
                          ));
                      })()}
                    {agrupacion === "camion" &&
                      (() => {
                        const grouped = new Map<string, number>();
                        for (const c of combustible) {
                          const key = c.camion?.ficha ?? "—";
                          grouped.set(
                            key,
                            (grouped.get(key) ?? 0) + (c.galones ?? 0)
                          );
                        }
                        return Array.from(grouped.entries())
                          .sort((a, b) => a[0].localeCompare(b[0]))
                          .map(([camion, galones]) => (
                            <TableRow key={camion}>
                              <TableCell>{camion}</TableCell>
                              <TableCell className="text-right">
                                {formatNumber(galones, 2)}
                              </TableCell>
                            </TableRow>
                          ));
                      })()}
                    {agrupacion === "general" && (
                      <TableRow>
                        <TableCell>Total Galones</TableCell>
                        <TableCell className="text-right">
                          {formatNumber(totalGalones, 2)}
                        </TableCell>
                      </TableRow>
                    )}
                    {agrupacion !== "general" && (
                      <TableRow className="font-semibold bg-muted/50">
                        <TableCell>Total</TableCell>
                        {tableHeaders.length > 2 && (
                          <TableCell />
                        )}
                        <TableCell className="text-right">
                          {formatNumber(totalGalones, 2)}
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
