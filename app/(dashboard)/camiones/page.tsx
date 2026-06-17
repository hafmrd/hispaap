import Link from "next/link";
import { getCamiones, deleteCamion } from "@/app/actions/camiones";
import { getCurrentUserRole } from "@/lib/auth";
import { formatNumber } from "@/lib/utils/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DeleteButton } from "@/components/delete-button";
import { PlusIcon, PencilIcon } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CamionesPage() {
  const [camiones, role] = await Promise.all([
    getCamiones(),
    getCurrentUserRole(),
  ]);
  const isAdmin = role === "admin";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Camiones</h1>
        {isAdmin && (
          <Link href="/camiones/nuevo">
            <Button>
              <PlusIcon className="size-4" />
              Nuevo
            </Button>
          </Link>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listado de camiones</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ficha</TableHead>
                <TableHead>Marca / Modelo</TableHead>
                <TableHead>Placa</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Volumen m³</TableHead>
                {isAdmin && <TableHead className="w-24">Acciones</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {camiones.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={isAdmin ? 6 : 5}
                    className="text-center text-muted-foreground"
                  >
                    No hay camiones registrados
                  </TableCell>
                </TableRow>
              ) : (
                camiones.map((camion) => (
                  <TableRow key={camion.id}>
                    <TableCell className="font-medium">
                      {camion.ficha}
                    </TableCell>
                    <TableCell>
                      {camion.marca ?? "—"}
                      {camion.marca && camion.modelo ? " / " : ""}
                      {camion.modelo ?? ""}
                    </TableCell>
                    <TableCell>{camion.placa ?? "—"}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          camion.tipo_propiedad === "propio"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {camion.tipo_propiedad === "propio"
                          ? "Propio"
                          : "Tercero"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {camion.volumen_m3 != null
                        ? formatNumber(camion.volumen_m3, 2)
                        : "—"}
                    </TableCell>
                    {isAdmin && (
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Link href={`/camiones/${camion.id}`}>
                            <Button variant="ghost" size="sm">
                              <PencilIcon className="size-4" />
                              <span className="sr-only">Editar</span>
                            </Button>
                          </Link>
                          <DeleteButton
                            id={camion.id}
                            deleteAction={deleteCamion}
                          />
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
