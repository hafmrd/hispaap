import { notFound, redirect } from "next/navigation";
import { getSuplidor, updateSuplidor } from "@/app/actions/suplidores";
import { getCurrentUserRole } from "@/lib/auth";
import { SuplidorForm } from "@/components/forms/suplidor-form";
import type { SuplidorFormData } from "@/lib/schemas";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditarSuplidorPage({ params }: Props) {
  const { id } = await params;
  const [suplidor, role] = await Promise.all([
    getSuplidor(id),
    getCurrentUserRole(),
  ]);

  if (role !== "admin") {
    redirect("/suplidores");
  }

  if (!suplidor) {
    notFound();
  }

  async function handleUpdate(data: SuplidorFormData) {
    "use server";
    await updateSuplidor(id, data);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Editar suplidor</h1>
      <SuplidorForm
        defaultValues={{
          nombre: suplidor.nombre,
          rnc: suplidor.rnc ?? "",
          contacto: suplidor.contacto ?? "",
          telefono: suplidor.telefono ?? "",
          direccion: suplidor.direccion ?? "",
          notas: suplidor.notas ?? "",
          activo: suplidor.activo,
        }}
        onSubmit={handleUpdate}
        submitLabel="Guardar cambios"
      />
    </div>
  );
}
