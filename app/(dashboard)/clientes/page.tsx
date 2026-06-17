import Link from "next/link";
import { getClientes, deleteCliente } from "@/app/actions/clientes";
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

export default async function ClientesPage() {
  const [clientes, role] = await Promise.all([
    getClientes(),
    getCurrentUserRole(),
  ]);
  const isAdmin = role === "admin";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Clientes</h1>
        {isAdmin && (
          <Link href="/clientes/nuevo">
            <Button>
              <PlusIcon className="size-4" />
              Nuevo
            </Button>
          </Link>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listado de clientes</CardTitle>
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
              {clientes.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={isAdmin ? 6 : 5}
                    className="text-center text-muted-foreground"
                  >
                    No hay clientes registrados
                  </TableCell>
                </TableRow>
              ) : (
                clientes.map((cliente) => (
                  <TableRow key={cliente.id}>
                    <TableCell className="font-medium">
                      {cliente.nombre}
                    </TableCell>
                    <TableCell>{cliente.rnc ?? "—"}</TableCell>
                    <TableCell>{cliente.contacto ?? "—"}</TableCell>
                    <TableCell>{cliente.telefono ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant={cliente.activo ? "default" : "secondary"}>
                        {cliente.activo ? "Activo" : "Inactivo"}
                      </Badge>
                    </TableCell>
                    {isAdmin && (
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Link href={`/clientes/${cliente.id}`}>
                            <Button variant="ghost" size="sm">
                              <PencilIcon className="size-4" />
                              <span className="sr-only">Editar</span>
                            </Button>
                          </Link>
                          <DeleteButton
                            id={cliente.id}
                            deleteAction={deleteCliente}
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
