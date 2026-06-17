import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUserRole } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FileText,
  User,
  Building,
  Factory,
  Fuel,
  Gauge,
} from "lucide-react";

export const dynamic = "force-dynamic";

const reports = [
  {
    href: "/reportes/pago-chofer",
    title: "Pago al chofer",
    description: "Detalle de viajes y tarifas por chofer y período.",
    icon: User,
  },
  {
    href: "/reportes/cobro-cliente",
    title: "Cobro al cliente",
    description: "Detalle de viajes y tarifas por cliente y período.",
    icon: Building,
  },
  {
    href: "/reportes/despacho-origen",
    title: "Despacho por origen",
    description: "Viajes y m³ agrupados por suplidor y cliente.",
    icon: Factory,
  },
  {
    href: "/reportes/cliente",
    title: "Reporte individual por cliente",
    description: "Resumen detallado de un cliente en un período.",
    icon: Building,
  },
  {
    href: "/reportes/combustible",
    title: "Combustible",
    description: "Registros por camión, por día y general.",
    icon: Fuel,
  },
  {
    href: "/reportes/eficiencia",
    title: "Eficiencia de combustible",
    description: "Comparativo km/galón por camión.",
    icon: Gauge,
  },
];

export default async function ReportesPage() {
  const role = await getCurrentUserRole();
  if (role !== "admin") {
    redirect("/");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Reportes</h1>
        <p className="text-sm text-muted-foreground">
          Genera reportes operativos con exportación a CSV y PDF.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reports.map((report) => {
          const Icon = report.icon;
          return (
            <Card key={report.href} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Icon className="h-5 w-5 text-primary" />
                  {report.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground mb-4">
                  {report.description}
                </p>
                <Link href={report.href} className="block">
                  <Button variant="secondary" className="w-full">
                    <FileText className="mr-2 h-4 w-4" />
                    Ver reporte
                  </Button>
                </Link>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
