"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PrinterIcon, FileDownIcon } from "lucide-react";
import { formatDate, formatNumber, formatCurrency } from "@/lib/utils/format";
import type { Viaje } from "@/types/database";

interface ConduceViewProps {
  viaje: Viaje;
}

export function ConduceView({ viaje }: ConduceViewProps) {
  function handlePrint() {
    window.print();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-xl font-semibold">
          Conduce {viaje.numero_conduce}
        </h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <PrinterIcon className="mr-2 size-4" />
            Imprimir
          </Button>
          <Button variant="outline" disabled>
            <FileDownIcon className="mr-2 size-4" />
            Descargar PDF
          </Button>
        </div>
      </div>

      <Card className="print:shadow-none print:border-0">
        <CardHeader className="border-b print:border-b">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">Hispanoamericano</CardTitle>
              <p className="text-sm text-muted-foreground print:text-black">
                Control de Flotilla - Conduce de Material
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground print:text-black">
                Conduce Nº
              </p>
              <p className="text-2xl font-bold">{viaje.numero_conduce}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground print:text-black">
                Fecha
              </p>
              <p className="font-medium">{formatDate(viaje.fecha)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground print:text-black">
                Camión
              </p>
              <p className="font-medium">
                {viaje.camion?.ficha} {viaje.camion?.marca && `- ${viaje.camion.marca}`}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground print:text-black">
                Suplidor (origen)
              </p>
              <p className="font-medium">{viaje.suplidor?.nombre}</p>
              <p className="text-sm">{viaje.suplidor?.direccion}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground print:text-black">
                Cliente (destino)
              </p>
              <p className="font-medium">{viaje.cliente?.nombre}</p>
              <p className="text-sm">{viaje.cliente?.direccion}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground print:text-black">
                Distancia
              </p>
              <p className="font-medium">
                {formatNumber(viaje.distancia_km, 2)} km
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground print:text-black">
                Volumen despachado
              </p>
              <p className="font-medium">
                {formatNumber(viaje.volumen_despachado_m3, 2)} m³
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground print:text-black">
                Chofer
              </p>
              <p className="font-medium">
                {viaje.chofer?.nombre} {viaje.chofer?.apellido}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground print:text-black">
                Tarifa chofer
              </p>
              <p className="font-medium">
                {formatCurrency(viaje.tarifa_chofer)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground print:text-black">
                Tarifa cliente
              </p>
              <p className="font-medium">
                {formatCurrency(viaje.tarifa_cliente)}
              </p>
            </div>
          </div>

          {viaje.notas && (
            <div>
              <p className="text-sm text-muted-foreground print:text-black">
                Notas
              </p>
              <p className="font-medium">{viaje.notas}</p>
            </div>
          )}

          <div className="border-t pt-6 print:pt-4">
            <div className="grid gap-8 sm:grid-cols-2">
              <div className="text-center">
                <div className="border-b border-black h-12" />
                <p className="mt-2 text-sm">Firma del chofer</p>
              </div>
              <div className="text-center">
                <div className="border-b border-black h-12" />
                <p className="mt-2 text-sm">Firma del cliente</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
