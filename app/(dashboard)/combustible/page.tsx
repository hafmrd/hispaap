import Link from "next/link";
import { getCombustible, deleteCombustible } from "@/app/actions/combustible";
import { getCamiones } from "@/app/actions/camiones";
import { getCurrentUserRole } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { DeleteButton } from "@/components/delete-button";
import { PlusIcon } from "lucide-react";
import { formatDate, formatNumber } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function CombustiblePage({
  searchParams,
}: {
  searchParams: Promise<{ desde?: string; hasta?: string; camionId?: string }>;
}) {
  const params = await searchParams;
  const [combustible, camiones, role] = await Promise.all([
    getCombustible({
      desde: params.desde,
      hasta: params.hasta,
      camionId: params.camionId,
    }),
    getCamiones(true),
    getCurrentUserRole(),
  ]);
  const isAdmin = role === "admin";

  const totalGalones = combustible.reduce(
    (sum, c) => sum + (c.galones ?? 0),
    0
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Combustible</h1>
        <Link href="/combustible/nuevo">
          <Button>
            <PlusIcon className="size-4" />
            Nuevo suministro
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="flex flex-wrap items-end gap-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Desde</label>
              <Input type="date" name="desde" defaultValue={params.desde} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Hasta</label>
              <Input type="date" name="hasta" defaultValue={params.hasta} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Camión</label>
              <Select name="camionId" defaultValue={params.camionId}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {camiones.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.ficha}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit">Filtrar</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Listado de suministros</CardTitle>
          <p className="text-sm text-muted-foreground">
            Total: {formatNumber(totalGalones, 2)} gal
          </p>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Camión</TableHead>
                  <TableHead className="text-right">Galones</TableHead>
                  {isAdmin && <TableHead className="w-20">Acciones</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {combustible.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={isAdmin ? 4 : 3}
                      className="text-center text-muted-foreground"
                    >
                      No hay suministros registrados
                    </TableCell>
                  </TableRow>
                ) : (
                  combustible.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>{formatDate(c.fecha)}</TableCell>
                      <TableCell>{c.camion?.ficha}</TableCell>
                      <TableCell className="text-right">
                        {formatNumber(c.galones, 2)}
                      </TableCell>
                      {isAdmin && (
                        <TableCell>
                          <DeleteButton
                            id={c.id}
                            deleteAction={deleteCombustible}
                          />
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
