import Link from "next/link";
import { getSuplidores, deleteSuplidor } from "@/app/actions/suplidores";
import { getCurrentUserRole } from "@/lib/auth";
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

export default async function SuplidoresPage() {
  const [suplidores, role] = await Promise.all([
    getSuplidores(),
    getCurrentUserRole(),
  ]);
  const isAdmin = role === "admin";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Suplidores</h1>
        {isAdmin && (
          <Link href="/suplidores/nuevo">
            <Button>
              <PlusIcon className="size-4" />
              Nuevo
            </Button>
          </Link>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listado de suplidores</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>RNC</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Teléfono</TableHead>
                <TableHead>Estado</TableHead>
                {isAdmin && <TableHead className="w-24">Acciones</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {suplidores.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={isAdmin ? 6 : 5}
                    className="text-center text-muted-foreground"
                  >
                    No hay suplidores registrados
                  </TableCell>
                </TableRow>
              ) : (
                suplidores.map((suplidor) => (
                  <TableRow key={suplidor.id}>
                    <TableCell className="font-medium">
                      {suplidor.nombre}
                    </TableCell>
                    <TableCell>{suplidor.rnc ?? "—"}</TableCell>
                    <TableCell>{suplidor.contacto ?? "—"}</TableCell>
                    <TableCell>{suplidor.telefono ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant={suplidor.activo ? "default" : "secondary"}>
                        {suplidor.activo ? "Activo" : "Inactivo"}
                      </Badge>
                    </TableCell>
                    {isAdmin && (
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Link href={`/suplidores/${suplidor.id}`}>
                            <Button variant="ghost" size="sm">
                              <PencilIcon className="size-4" />
                              <span className="sr-only">Editar</span>
                            </Button>
                          </Link>
                          <DeleteButton
                            id={suplidor.id}
                            deleteAction={deleteSuplidor}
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
