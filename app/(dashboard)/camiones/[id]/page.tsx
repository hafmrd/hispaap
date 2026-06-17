import { notFound, redirect } from "next/navigation";
import { getCamion, updateCamion } from "@/app/actions/camiones";
import { getCurrentUserRole } from "@/lib/auth";
import { CamionForm } from "@/components/forms/camion-form";
import type { CamionFormData } from "@/lib/schemas";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditarCamionPage({ params }: Props) {
  const { id } = await params;
  const [camion, role] = await Promise.all([
    getCamion(id),
    getCurrentUserRole(),
  ]);

  if (role !== "admin") {
    redirect("/camiones");
  }

  if (!camion) {
    notFound();
  }

  async function handleUpdate(data: CamionFormData) {
    "use server";
    await updateCamion(id, data);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Editar camión</h1>
      <CamionForm
        defaultValues={{
          ficha: camion.ficha,
          marca: camion.marca ?? "",
          modelo: camion.modelo ?? "",
          chasis: camion.chasis ?? "",
          placa: camion.placa ?? "",
          tipo_propiedad: camion.tipo_propiedad,
          cama_largo: camion.cama_largo ?? undefined,
          cama_ancho: camion.cama_ancho ?? undefined,
          cama_profundidad: camion.cama_profundidad ?? undefined,
          activo: camion.activo,
        }}
        onSubmit={handleUpdate}
        submitLabel="Guardar cambios"
      />
    </div>
  );
}
