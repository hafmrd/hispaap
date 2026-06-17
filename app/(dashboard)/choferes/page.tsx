import Link from "next/link";
import { parseISO, addDays, isBefore } from "date-fns";
import { getChoferes, deleteChofer } from "@/app/actions/choferes";
import { getCurrentUserRole } from "@/lib/auth";
import { formatDate } from "@/lib/utils/format";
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

function getLicenciaAlerta(vencimiento?: string | null):
  | { variant: "destructive"; className?: string; mensaje: string }
  | { variant: "outline"; className: string; mensaje: string }
  | null {
  if (!vencimiento) return null;
  const fecha = parseISO(vencimiento);
  const hoy = new Date();
  const limite = addDays(hoy, 30);

  if (isBefore(fecha, hoy)) {
    return { variant: "destructive", mensaje: "Vencida" };
  }
  if (isBefore(fecha, limite)) {
    return {
      variant: "outline",
      className:
        "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-200",
      mensaje: "Por vencer",
    };
  }
  return null;
}

export default async function ChoferesPage() {
  const [choferes, role] = await Promise.all([
    getChoferes(),
    getCurrentUserRole(),
  ]);
  const isAdmin = role === "admin";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Choferes</h1>
        {isAdmin && (
          <Link href="/choferes/nuevo">
            <Button>
              <PlusIcon className="size-4" />
              Nuevo
            </Button>
          </Link>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listado de choferes</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre completo</TableHead>
                <TableHead>Cédula</TableHead>
                <TableHead>Licencia</TableHead>
                <TableHead>Vencimiento</TableHead>
                {isAdmin && <TableHead className="w-24">Acciones</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {choferes.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={isAdmin ? 5 : 4}
                    className="text-center text-muted-foreground"
                  >
                    No hay choferes registrados
                  </TableCell>
                </TableRow>
              ) : (
                choferes.map((chofer) => {
                  const alerta = getLicenciaAlerta(chofer.licencia_vencimiento);
                  return (
                    <TableRow key={chofer.id}>
                      <TableCell className="font-medium">
                        {chofer.nombre} {chofer.apellido ?? ""}
                      </TableCell>
                      <TableCell>{chofer.cedula ?? "—"}</TableCell>
                      <TableCell>
                        {chofer.licencia_numero ?? "—"}
                        {chofer.licencia_numero && chofer.licencia_categoria
                          ? ` (${chofer.licencia_categoria})`
                          : chofer.licencia_categoria
                            ? `Cat. ${chofer.licencia_categoria}`
                            : ""}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {formatDate(chofer.licencia_vencimiento)}
                          {alerta && (
                            <Badge
                              variant={alerta.variant}
                              className={alerta.className}
                            >
                              {alerta.mensaje}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      {isAdmin && (
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Link href={`/choferes/${chofer.id}`}>
                              <Button variant="ghost" size="sm">
                                <PencilIcon className="size-4" />
                                <span className="sr-only">Editar</span>
                              </Button>
                            </Link>
                            <DeleteButton
                              id={chofer.id}
                              deleteAction={deleteChofer}
                            />
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
