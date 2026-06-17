import { createClient } from "@/lib/supabase/server";
import {
  getViajesPorDia,
  getCombustiblePorDia,
  getEficienciaPorCamion,
} from "@/app/actions/dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/lib/utils/format";
import { ViajesChart } from "@/components/dashboard/viajes-chart";
import { EficienciaChart } from "@/components/dashboard/eficiencia-chart";
import { Truck, Droplets, Route, Package } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const hoy = new Date().toISOString().split("T")[0];
  const desde = startOfMonth.toISOString().split("T")[0];

  const { data: viajesMes } = await supabase
    .from("viajes")
    .select("distancia_km, volumen_despachado_m3")
    .gte("fecha", desde);

  const { data: combustibleMes } = await supabase
    .from("combustible")
    .select("galones")
    .gte("fecha", desde);

  const [viajesPorDia, combustiblePorDia, eficiencia] = await Promise.all([
    getViajesPorDia(desde, hoy),
    getCombustiblePorDia(desde, hoy),
    getEficienciaPorCamion(),
  ]);

  const totalKm = viajesMes?.reduce((sum, v) => sum + (v.distancia_km ?? 0), 0) ?? 0;
  const totalM3 = viajesMes?.reduce((sum, v) => sum + (v.volumen_despachado_m3 ?? 0), 0) ?? 0;
  const totalGalones = combustibleMes?.reduce((sum, c) => sum + (c.galones ?? 0), 0) ?? 0;
  const eficienciaPromedio = totalGalones > 0 ? totalKm / totalGalones : 0;
  const totalViajes = viajesMes?.length ?? 0;

  const kpi = [
    {
      title: "Viajes del mes",
      value: totalViajes,
      icon: Route,
      suffix: "viajes",
    },
    {
      title: "m³ despachados",
      value: formatNumber(totalM3, 2),
      icon: Package,
      suffix: "m³",
    },
    {
      title: "Galones consumidos",
      value: formatNumber(totalGalones, 2),
      icon: Droplets,
      suffix: "gal",
    },
    {
      title: "Eficiencia promedio",
      value: formatNumber(eficienciaPromedio, 2),
      icon: Truck,
      suffix: "km/gal",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">
          Resumen operativo del mes en curso.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpi.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{item.value}</div>
                <p className="text-xs text-muted-foreground">{item.suffix}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Tendencia de viajes y despacho</CardTitle>
          </CardHeader>
          <CardContent>
            <ViajesChart data={viajesPorDia} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Eficiencia por camión</CardTitle>
          </CardHeader>
          <CardContent>
            <EficienciaChart
              data={eficiencia.map((e) => ({
                ficha: e.ficha,
                eficiencia: Number(e.eficiencia.toFixed(2)),
              }))}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Combustible por día</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {combustiblePorDia.length === 0
              ? "No hay registros de combustible en el período."
              : `${formatNumber(
                  combustiblePorDia.reduce((s, c) => s + c.galones, 0),
                  2
                )} galones registrados.`}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
