import { redirect } from "next/navigation";
import { createRuta } from "@/app/actions/rutas";
import { getSuplidores } from "@/app/actions/suplidores";
import { getClientes } from "@/app/actions/clientes";
import { getCurrentUserRole } from "@/lib/auth";
import { RutaForm } from "@/components/forms/ruta-form";
import type { RutaDistanciaFormData } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export default async function NuevaRutaPage() {
  const role = await getCurrentUserRole();

  if (role !== "admin") {
    redirect("/rutas");
  }

  const [suplidores, clientes] = await Promise.all([
    getSuplidores(true),
    getClientes(true),
  ]);

  async function handleCreate(data: RutaDistanciaFormData) {
    "use server";
    await createRuta(data);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Nueva ruta</h1>
      <RutaForm
        suplidores={suplidores}
        clientes={clientes}
        onSubmit={handleCreate}
        submitLabel="Crear ruta"
      />
    </div>
  );
}
