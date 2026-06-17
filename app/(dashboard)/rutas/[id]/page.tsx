import { notFound, redirect } from "next/navigation";
import { getRutas, updateRuta } from "@/app/actions/rutas";
import { getSuplidores } from "@/app/actions/suplidores";
import { getClientes } from "@/app/actions/clientes";
import { getCurrentUserRole } from "@/lib/auth";
import { RutaForm } from "@/components/forms/ruta-form";
import type { RutaDistanciaFormData } from "@/lib/schemas";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditarRutaPage({ params }: Props) {
  const { id } = await params;
  const [rutas, suplidores, clientes, role] = await Promise.all([
    getRutas(),
    getSuplidores(true),
    getClientes(true),
    getCurrentUserRole(),
  ]);

  if (role !== "admin") {
    redirect("/rutas");
  }

  const ruta = rutas.find((r) => r.id === id);

  if (!ruta) {
    notFound();
  }

  async function handleUpdate(data: RutaDistanciaFormData) {
    "use server";
    await updateRuta(id, data);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Editar ruta</h1>
      <RutaForm
        suplidores={suplidores}
        clientes={clientes}
        defaultValues={{
          suplidor_id: ruta.suplidor_id,
          cliente_id: ruta.cliente_id,
          distancia_km: ruta.distancia_km,
        }}
        onSubmit={handleUpdate}
        submitLabel="Guardar cambios"
      />
    </div>
  );
}
