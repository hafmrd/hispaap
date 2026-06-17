import Link from "next/link";
import { notFound } from "next/navigation";
import { getViajes, deleteViaje } from "@/app/actions/viajes";
import { getCurrentUserRole } from "@/lib/auth";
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
import { PlusIcon, EyeIcon } from "lucide-react";
import { formatDate, formatNumber } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function ViajesPage() {
  const [viajes, role] = await Promise.all([getViajes(), getCurrentUserRole()]);
  const isAdmin = role === "admin";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Control de Viajes</h1>
        <Link href="/viajes/nuevo">
          <Button>
            <PlusIcon className="size-4" />
            Nuevo viaje
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listado de conduces</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Conduce</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Origen</TableHead>
                  <TableHead>Destino</TableHead>
                  <TableHead>Camión</TableHead>
                  <TableHead>Chofer</TableHead>
                  <TableHead className="text-right">Distancia</TableHead>
                  <TableHead className="text-right">m³</TableHead>
                  <TableHead className="w-28">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {viajes.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className="text-center text-muted-foreground"
                    >
                      No hay viajes registrados
                    </TableCell>
                  </TableRow>
                ) : (
                  viajes.map((viaje) => (
                    <TableRow key={viaje.id}>
                      <TableCell className="font-medium">
                        {viaje.numero_conduce}
                      </TableCell>
                      <TableCell>{formatDate(viaje.fecha)}</TableCell>
                      <TableCell>{viaje.suplidor?.nombre}</TableCell>
                      <TableCell>{viaje.cliente?.nombre}</TableCell>
                      <TableCell>{viaje.camion?.ficha}</TableCell>
                      <TableCell>
                        {viaje.chofer?.nombre} {viaje.chofer?.apellido}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatNumber(viaje.distancia_km, 2)} km
                      </TableCell>
                      <TableCell className="text-right">
                        {formatNumber(viaje.volumen_despachado_m3, 2)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Link href={`/viajes/${viaje.id}`}>
                            <Button variant="ghost" size="sm">
                              <EyeIcon className="size-4" />
                              <span className="sr-only">Ver</span>
                            </Button>
                          </Link>
                          {isAdmin && (
                            <DeleteButton
                              id={viaje.id}
                              deleteAction={deleteViaje}
                            />
                          )}
                        </div>
                      </TableCell>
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
