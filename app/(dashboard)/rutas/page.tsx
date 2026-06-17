import Link from "next/link";
import { getRutas, deleteRuta } from "@/app/actions/rutas";
import { getCurrentUserRole } from "@/lib/auth";
import { formatNumber } from "@/lib/utils/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

export default async function RutasPage() {
  const [rutas, role] = await Promise.all([getRutas(), getCurrentUserRole()]);
  const isAdmin = role === "admin";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Rutas y distancias</h1>
        {isAdmin && (
          <Link href="/rutas/nuevo">
            <Button>
              <PlusIcon className="size-4" />
              Nuevo
            </Button>
          </Link>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listado de rutas</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Suplidor</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Distancia (km)</TableHead>
                {isAdmin && <TableHead className="w-24">Acciones</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rutas.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={isAdmin ? 4 : 3}
                    className="text-center text-muted-foreground"
                  >
                    No hay rutas registradas
                  </TableCell>
                </TableRow>
              ) : (
                rutas.map((ruta) => (
                  <TableRow key={ruta.id}>
                    <TableCell className="font-medium">
                      {ruta.suplidor?.nombre ?? "—"}
                    </TableCell>
                    <TableCell>{ruta.cliente?.nombre ?? "—"}</TableCell>
                    <TableCell>{formatNumber(ruta.distancia_km, 2)}</TableCell>
                    {isAdmin && (
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Link href={`/rutas/${ruta.id}`}>
                            <Button variant="ghost" size="sm">
                              <PencilIcon className="size-4" />
                              <span className="sr-only">Editar</span>
                            </Button>
                          </Link>
                          <DeleteButton id={ruta.id} deleteAction={deleteRuta} />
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
