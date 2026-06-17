import { redirect } from "next/navigation";
import { getCurrentUserRole } from "@/lib/auth";
import { getViajes } from "@/app/actions/viajes";
import { getSuplidores } from "@/app/actions/suplidores";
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

export const dynamic = "force-dynamic";

interface SearchParams {
  suplidorId?: string;
  desde?: string;
  hasta?: string;
}

interface GroupRow {
  suplidor: string;
  cliente: string;
  viajes: number;
  m3: number;
}

export default async function DespachoOrigenPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const role = await getCurrentUserRole();
  if (role !== "admin") {
    redirect("/");
  }

  const params = await searchParams;
  const suplidorId = params.suplidorId?.trim() || "";
  const desde = params.desde?.trim() || "";
  const hasta = params.hasta?.trim() || "";

  const [viajes, suplidores] = await Promise.all([
    getViajes({
      suplidorId: suplidorId || undefined,
      desde: desde || undefined,
      hasta: hasta || undefined,
    }),
    getSuplidores(),
  ]);

  const selectedSuplidor = suplidores.find((s) => s.id === suplidorId);

  const grouped = new Map<string, GroupRow>();
  for (const v of viajes) {
    const key = `${v.suplidor_id}-${v.cliente_id}`;
    const existing = grouped.get(key);
    if (existing) {
      existing.viajes += 1;
      existing.m3 += v.volumen_despachado_m3 ?? 0;
    } else {
      grouped.set(key, {
        suplidor: v.suplidor?.nombre ?? "—",
        cliente: v.cliente?.nombre ?? "—",
        viajes: 1,
        m3: v.volumen_despachado_m3 ?? 0,
      });
    }
  }

  const rows = Array.from(grouped.values()).sort(
    (a, b) =>
      a.suplidor.localeCompare(b.suplidor) ||
      a.cliente.localeCompare(b.cliente)
  );

  const totalViajes = rows.reduce((sum, r) => sum + r.viajes, 0);
  const totalM3 = rows.reduce((sum, r) => sum + r.m3, 0);

  const filters = [
    selectedSuplidor
      ? `Suplidor: ${selectedSuplidor.nombre}`
      : "Suplidor: Todos",
    desde ? `Desde: ${formatDate(desde)}` : null,
    hasta ? `Hasta: ${formatDate(hasta)}` : null,
  ].filter((f): f is string => Boolean(f));

  const pdfRows = rows.map((r) => [
    r.suplidor,
    r.cliente,
    r.viajes,
    formatNumber(r.m3, 2),
  ]);

  const reportHtml = generateReportHtml({
    title: "Despacho por Origen",
    subtitle: selectedSuplidor?.nombre ?? "Todos los suplidores",
    filters,
    headers: ["Suplidor", "Cliente", "Viajes", "m³ Total"],
    rows: pdfRows,
    totals: ["", "Total", totalViajes, formatNumber(totalM3, 2)],
    generatedAt: formatDate(new Date().toISOString()),
  });

  const csvRows = rows.map((r) => ({
    Suplidor: r.suplidor,
    Cliente: r.cliente,
    Viajes: r.viajes,
    "m³ Total": formatNumber(r.m3, 2),
  }));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Despacho por origen</h1>
        <p className="text-sm text-muted-foreground">
          Viajes y m³ agrupados por suplidor y cliente.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="flex flex-wrap items-end gap-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Suplidor</label>
              <Select name="suplidorId" defaultValue={suplidorId}>
                <SelectTrigger className="w-56">
                  <SelectValue placeholder="Todos los suplidores" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos los suplidores</SelectItem>
                  {suplidores.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.nombre}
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
              filename={`despacho-origen-${desde || "inicio"}-${hasta || "fin"}.csv`}
            />
            <PdfExportButton
              html={reportHtml}
              filename={`despacho-origen-${desde || "inicio"}-${hasta || "fin"}.pdf`}
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Suplidor</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead className="text-right">Viajes</TableHead>
                  <TableHead className="text-right">m³ Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center text-muted-foreground"
                    >
                      No hay viajes que coincidan con los filtros
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((r, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{r.suplidor}</TableCell>
                      <TableCell>{r.cliente}</TableCell>
                      <TableCell className="text-right">{r.viajes}</TableCell>
                      <TableCell className="text-right">
                        {formatNumber(r.m3, 2)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
                {rows.length > 0 && (
                  <TableRow className="font-semibold bg-muted/50">
                    <TableCell colSpan={2}>Total</TableCell>
                    <TableCell className="text-right">{totalViajes}</TableCell>
                    <TableCell className="text-right">
                      {formatNumber(totalM3, 2)}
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
