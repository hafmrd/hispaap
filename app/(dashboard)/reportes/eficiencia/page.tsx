import { redirect } from "next/navigation";
import { getCurrentUserRole } from "@/lib/auth";
import { getViajes } from "@/app/actions/viajes";
import { getCombustible } from "@/app/actions/combustible";
import { getCamiones } from "@/app/actions/camiones";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CsvExportButton } from "@/components/reports/csv-export-button";
import { PdfExportButton } from "@/components/reports/pdf-export-button";
import { generateReportHtml } from "@/lib/utils/reports";
import { formatDate, formatNumber } from "@/lib/utils/format";
import type { Viaje, Combustible, Camion } from "@/types/database";

export const dynamic = "force-dynamic";

interface SearchParams {
  desde?: string;
  hasta?: string;
}

interface EficienciaRow {
  camion: Camion;
  viajes: number;
  kmTotal: number;
  galonesTotal: number;
  eficiencia: number | null;
}

export default async function EficienciaPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const role = await getCurrentUserRole();
  if (role !== "admin") {
    redirect("/");
  }

  const params = await searchParams;
  const desde = params.desde?.trim() || "";
  const hasta = params.hasta?.trim() || "";

  const [viajes, combustible, camiones] = await Promise.all([
    getViajes({
      desde: desde || undefined,
      hasta: hasta || undefined,
    }),
    getCombustible({
      desde: desde || undefined,
      hasta: hasta || undefined,
    }),
    getCamiones(),
  ]);

  const viajesPorCamion = new Map<string, Viaje[]>();
  for (const v of viajes) {
    const list = viajesPorCamion.get(v.camion_id) ?? [];
    list.push(v);
    viajesPorCamion.set(v.camion_id, list);
  }

  const combustiblePorCamion = new Map<string, Combustible[]>();
  for (const c of combustible) {
    const list = combustiblePorCamion.get(c.camion_id) ?? [];
    list.push(c);
    combustiblePorCamion.set(c.camion_id, list);
  }

  const rows: EficienciaRow[] = camiones
    .map((camion) => {
      const viajesCamion = viajesPorCamion.get(camion.id) ?? [];
      const combustibleCamion = combustiblePorCamion.get(camion.id) ?? [];
      const kmTotal = viajesCamion.reduce(
        (sum, v) => sum + (v.distancia_km ?? 0),
        0
      );
      const galonesTotal = combustibleCamion.reduce(
        (sum, c) => sum + (c.galones ?? 0),
        0
      );
      return {
        camion,
        viajes: viajesCamion.length,
        kmTotal,
        galonesTotal,
        eficiencia: galonesTotal > 0 ? kmTotal / galonesTotal : null,
      };
    })
    .sort((a, b) => a.camion.ficha.localeCompare(b.camion.ficha));

  const filasConEficiencia = rows.filter((r) => r.eficiencia !== null);
  const eficienciaPromedio =
    filasConEficiencia.length > 0
      ? filasConEficiencia.reduce((sum, r) => sum + (r.eficiencia ?? 0), 0) /
        filasConEficiencia.length
      : null;

  const totalKm = rows.reduce((sum, r) => sum + r.kmTotal, 0);
  const totalGalones = rows.reduce((sum, r) => sum + r.galonesTotal, 0);

  const filters = [
    desde ? `Desde: ${formatDate(desde)}` : null,
    hasta ? `Hasta: ${formatDate(hasta)}` : null,
  ].filter((f): f is string => Boolean(f));

  const pdfRows = rows.map((r) => [
    r.camion.ficha,
    r.viajes,
    formatNumber(r.kmTotal, 2),
    formatNumber(r.galonesTotal, 2),
    r.eficiencia !== null ? formatNumber(r.eficiencia, 2) : "—",
  ]);

  const reportHtml = generateReportHtml({
    title: "Eficiencia de Combustible",
    subtitle:
      eficienciaPromedio !== null
        ? `Eficiencia promedio: ${formatNumber(eficienciaPromedio, 2)} km/gal`
        : undefined,
    filters,
    headers: ["Camión", "Viajes", "km total", "Galones", "Eficiencia (km/gal)"],
    rows: pdfRows,
    totals: [
      "Total / Promedio",
      rows.reduce((sum, r) => sum + r.viajes, 0),
      formatNumber(totalKm, 2),
      formatNumber(totalGalones, 2),
      totalGalones > 0 ? formatNumber(totalKm / totalGalones, 2) : "—",
    ],
    generatedAt: formatDate(new Date().toISOString()),
  });

  const csvRows = rows.map((r) => ({
    Camión: r.camion.ficha,
    Viajes: r.viajes,
    "km total": formatNumber(r.kmTotal, 2),
    Galones: formatNumber(r.galonesTotal, 2),
    Eficiencia: r.eficiencia !== null ? formatNumber(r.eficiencia, 2) : "—",
  }));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Eficiencia de combustible</h1>
        <p className="text-sm text-muted-foreground">
          Comparativo km/galón por camión.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="flex flex-wrap items-end gap-3">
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

      {eficienciaPromedio !== null && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Eficiencia promedio general
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {formatNumber(eficienciaPromedio, 2)} km/gal
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Resultados</CardTitle>
          <div className="flex items-center gap-2">
            <CsvExportButton
              rows={csvRows}
              filename={`eficiencia-${desde || "inicio"}-${hasta || "fin"}.csv`}
            />
            <PdfExportButton
              html={reportHtml}
              filename={`eficiencia-${desde || "inicio"}-${hasta || "fin"}.pdf`}
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Camión</TableHead>
                  <TableHead className="text-right">Viajes</TableHead>
                  <TableHead className="text-right">km total</TableHead>
                  <TableHead className="text-right">Galones</TableHead>
                  <TableHead className="text-right">Eficiencia (km/gal)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center text-muted-foreground"
                    >
                      No hay datos que coincidan con los filtros
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((r) => (
                    <TableRow key={r.camion.id}>
                      <TableCell>{r.camion.ficha}</TableCell>
                      <TableCell className="text-right">{r.viajes}</TableCell>
                      <TableCell className="text-right">
                        {formatNumber(r.kmTotal, 2)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatNumber(r.galonesTotal, 2)}
                      </TableCell>
                      <TableCell className="text-right">
                        {r.eficiencia !== null
                          ? `${formatNumber(r.eficiencia, 2)} km/gal`
                          : "—"}
                      </TableCell>
                    </TableRow>
                  ))
                )}
                {rows.length > 0 && (
                  <TableRow className="font-semibold bg-muted/50">
                    <TableCell>Total / Promedio</TableCell>
                    <TableCell className="text-right">
                      {rows.reduce((sum, r) => sum + r.viajes, 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatNumber(totalKm, 2)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatNumber(totalGalones, 2)}
                    </TableCell>
                    <TableCell className="text-right">
                      {totalGalones > 0
                        ? `${formatNumber(totalKm / totalGalones, 2)} km/gal`
                        : "—"}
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
